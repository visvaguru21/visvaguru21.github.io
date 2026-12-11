import { buildIdeaPrompt, getTemplateFields, IdeaInputError, normalizeIdea } from './lib/prompt-builder.mjs';
import { COMMON_FIELDS, LIMITS, PLACEHOLDERS, PROMPT_VERSION, REFERENCE_MODES, SAMPLES, TEMPLATES } from './lib/templates.mjs';
import { buildDownloadBrief, buildEnquiryMessage, createMessageHandoff } from './lib/chat-handoff.mjs';

const $ = selector => document.querySelector(selector);
const STORAGE_KEY = 'eleven-layers.idea-studio.v2';
const LEGACY_KEY = 'eleven-layers.idea-studio.v1';
const categoryKeys = Object.keys(TEMPLATES);
const commonKeys = COMMON_FIELDS.map(field => field.id);

function emptyState() {
  return {
    version: 2,
    step: 1,
    maxStep: 1,
    category: 'custom',
    rawIdea: '',
    common: {},
    categories: {},
    references: {},
    prompt: '',
    generatedPrompt: '',
    promptEdited: false,
    templateVersion: PROMPT_VERSION,
    order: { quantity: '', neededBy: '', budget: '', notes: '' },
    hasImage: false,
    enquiry: '',
    generatedEnquiry: '',
    enquiryEdited: false,
  };
}

let state = emptyState();
let storageAvailable = true;
let restored = false;
let pendingPrompt = null;
let confirmationAction = null;
let currentEnquiry = '';

function checkedText(value, max, fallback = '') {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || Array.from(value).length > max) throw new Error('Invalid draft');
  return value;
}

function mapLegacyStep(rawStep) {
  const numeric = Number(rawStep) || 1;
  return Math.max(1, Math.min(3, numeric >= 3 ? 3 : numeric));
}

function restoreDraft() {
  try {
    let fromLegacy = false;
    let saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      saved = sessionStorage.getItem(LEGACY_KEY);
      fromLegacy = Boolean(saved);
    }
    if (!saved) return;
    if (saved.length > 200000) throw new Error('Draft too large');
    const data = JSON.parse(saved);
    if ((data.version !== 1 && data.version !== 2) || !categoryKeys.includes(data.category)) {
      throw new Error('Unknown draft');
    }
    const next = emptyState();
    next.category = data.category;
    next.rawIdea = checkedText(data.rawIdea, LIMITS.rawIdea);
    for (const field of COMMON_FIELDS) {
      next.common[field.id] = checkedText(data.common?.[field.id], LIMITS.detail);
    }
    for (const category of categoryKeys) {
      next.categories[category] = {};
      for (const field of TEMPLATES[category].fields) {
        next.categories[category][field.id] = checkedText(data.categories?.[category]?.[field.id], LIMITS.detail);
      }
      next.references[category] = REFERENCE_MODES.includes(data.references?.[category]) ? data.references[category] : 'unspecified';
    }
    for (const key of ['prompt', 'generatedPrompt', 'enquiry', 'generatedEnquiry']) {
      next[key] = checkedText(data[key], 20000);
    }
    next.promptEdited = Boolean(data.promptEdited);
    next.enquiryEdited = Boolean(data.enquiryEdited);
    for (const key of ['quantity', 'neededBy', 'budget', 'notes']) {
      const limit = key === 'notes' ? 1500 : key === 'budget' ? 100 : 30;
      next.order[key] = checkedText(data.order?.[key], limit);
    }
    next.hasImage = data.hasImage === true;
    next.maxStep = mapLegacyStep(data.maxStep);
    next.step = Math.max(1, Math.min(next.maxStep, mapLegacyStep(data.step)));
    if (!next.rawIdea.trim()) {
      next.step = 1;
      next.maxStep = 1;
    }
    if (data.templateVersion !== PROMPT_VERSION) {
      next.step = Math.min(next.step, 2);
      next.maxStep = Math.min(next.maxStep, 2);
    }
    state = next;
    restored = Boolean(next.rawIdea.trim() || next.prompt.trim());
    if (fromLegacy) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        sessionStorage.removeItem(LEGACY_KEY);
      } catch {
        // Ignore migration storage cleanup errors; draft remains active in memory.
      }
    }
  } catch {
    $('#draft-notice').hidden = false;
    $('#draft-notice').textContent = 'The saved draft could not be restored. Start here, or paste a brief you downloaded earlier.';
  }
}

function saveDraft() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    if (storageAvailable) {
      $('#draft-notice').hidden = false;
      $('#draft-notice').textContent = 'This browser can’t save your draft automatically. Keep this page open and download your brief before switching apps.';
    }
    storageAvailable = false;
  }
}

function announce(message) {
  $('#status-message').textContent = message;
}

function clearError() {
  $('#error-message').hidden = true;
  $('#error-message').textContent = '';
  document.querySelectorAll('[aria-invalid="true"]').forEach(input => input.removeAttribute('aria-invalid'));
}

function showError(error, focusTarget) {
  const message = error instanceof Error ? error.message : String(error);
  $('#error-message').textContent = message;
  $('#error-message').hidden = false;
  if (focusTarget) {
    focusTarget.setAttribute('aria-invalid', 'true');
    focusTarget.focus();
  } else {
    $('#error-message').scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
}

function readIdea() {
  return {
    category: state.category,
    rawIdea: state.rawIdea,
    referenceMode: state.category === 'miniature' ? (state.references.miniature || 'unspecified') : 'unspecified',
    details: { ...state.common, ...state.categories[state.category] },
  };
}

function readOrder() {
  return { ...state.order, hasImage: state.hasImage };
}

function updateSummary() {
  $('#summary-category').textContent = TEMPLATES[state.category].label;
  $('#summary-text').textContent = state.rawIdea.trim() || 'Tell us about the object you have in mind. We’ll help you prepare the next step.';
  $('#idea-count').textContent = Array.from(state.rawIdea).length.toLocaleString('en-IN') + ' / 4,000';
}

function renderFields() {
  const fields = getTemplateFields(state.category);
  const firstIds = [...TEMPLATES[state.category].fields.slice(0, 2).map(field => field.id), 'size'];
  const primary = $('#primary-fields');
  const extra = $('#extra-fields');
  primary.replaceChildren();
  extra.replaceChildren();
  for (const field of fields) {
    const wrapper = document.createElement('div');
    const label = document.createElement('label');
    label.htmlFor = 'detail-' + field.id;
    label.textContent = field.label;
    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'detail-' + field.id;
    input.maxLength = LIMITS.detail;
    input.placeholder = PLACEHOLDERS[field.id] || 'Optional';
    input.value = (commonKeys.includes(field.id) ? state.common : state.categories[state.category])?.[field.id] || '';
    input.addEventListener('input', () => {
      if (commonKeys.includes(field.id)) state.common[field.id] = input.value;
      else {
        state.categories[state.category] ??= {};
        state.categories[state.category][field.id] = input.value;
      }
      clearError();
      saveDraft();
    });
    wrapper.append(label, input);
    (firstIds.includes(field.id) ? primary : extra).append(wrapper);
  }
  $('#reference-field').hidden = state.category !== 'miniature';
  $('#reference-mode').value = state.references.miniature || 'unspecified';
}

function fillForm() {
  document.querySelectorAll('details').forEach(details => { details.open = false; });
  $('#idea-description').value = state.rawIdea;
  document.querySelector('input[name=category][value="' + state.category + '"]').checked = true;
  for (const key of ['quantity', 'neededBy', 'budget', 'notes']) {
    const id = key === 'neededBy' ? 'order-date' : 'order-' + key;
    $('#' + id).value = state.order[key];
  }
  $('#has-image').checked = state.hasImage;
  $('#prepared-prompt').value = state.prompt;
  $('#enquiry-text').value = state.enquiry;
  updateSummary();
  renderFields();
}

function acceptPrompt(result, keepEdited = false) {
  state.generatedPrompt = result.prompt;
  if (!keepEdited) state.prompt = result.prompt;
  state.promptEdited = state.prompt !== state.generatedPrompt;
  state.templateVersion = result.templateVersion;
  $('#prepared-prompt').value = state.prompt;
  saveDraft();
  if (keepEdited) announce('Your edited prompt is kept. Check that it includes the details you just changed.');
}

function openPromptDialog(result) {
  pendingPrompt = result;
  $('#prompt-dialog').showModal();
  $('#prompt-dialog-title').focus();
}

function ensurePrompt({ force = false, interactive = false } = {}) {
  const result = buildIdeaPrompt(readIdea());
  $('#prompt-notices').hidden = !result.notices.length;
  $('#prompt-notices').textContent = result.notices.map(item => item.text).join(' ');
  if (state.promptEdited && state.prompt && (force || result.prompt !== state.generatedPrompt)) {
    if (interactive) {
      openPromptDialog(result);
      return false;
    }
    $('#prepared-prompt').value = state.prompt;
    return true;
  }
  if (!state.prompt || force || (!state.promptEdited && result.prompt !== state.generatedPrompt)) {
    acceptPrompt(result, false);
  } else {
    $('#prepared-prompt').value = state.prompt;
  }
  return true;
}

function updateWhatsappLabel() {
  try {
    const link = createMessageHandoff('whatsapp', state.enquiry);
    $('#whatsapp-action').firstChild.textContent = link.copyRequired ? 'Copy & open WhatsApp ' : 'Continue on WhatsApp ';
  } catch {
    $('#whatsapp-action').firstChild.textContent = 'Continue on WhatsApp ';
  }
}

function refreshEnquiry() {
  try {
    currentEnquiry = buildEnquiryMessage(readIdea(), readOrder());
    if (!state.enquiryEdited || !state.enquiry.trim()) {
      state.enquiry = currentEnquiry;
      state.generatedEnquiry = currentEnquiry;
      state.enquiryEdited = false;
      $('#enquiry-text').value = state.enquiry;
    }
    $('#enquiry-stale').hidden = !(state.enquiryEdited && currentEnquiry !== state.generatedEnquiry);
    updateWhatsappLabel();
    saveDraft();
    return true;
  } catch {
    return false;
  }
}

function displayStep(step, { focus = true } = {}) {
  state.step = step;
  state.maxStep = Math.max(state.maxStep, step);
  document.querySelectorAll('.studio-step').forEach(section => {
    section.hidden = section.id !== 'step-' + step;
  });
  document.querySelectorAll('[data-step]').forEach(button => {
    const number = Number(button.dataset.step);
    button.disabled = number > state.maxStep;
    button.classList.toggle('is-complete', number < step);
    if (number === step) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  clearError();
  announce('');
  if (step === 2) renderFields();
  if (step === 3) {
    refreshEnquiry();
    try {
      ensurePrompt({ interactive: false });
    } catch {
      // Prompt errors surface only if user opens ChatGPT helper or downloads brief.
    }
  }
  saveDraft();
  if (focus) {
    $('#heading-' + step).focus({ preventScroll: true });
    $('.studio-card').scrollIntoView({ block: 'start', behavior: 'instant' });
  }
}

function validateDescription() {
  state.rawIdea = $('#idea-description').value;
  try {
    normalizeIdea(readIdea());
    return true;
  } catch (error) {
    showError(error, $('#idea-description'));
    return false;
  }
}

function validateShapeForm() {
  clearError();
  if (!validateDescription()) return false;
  const quantityInput = $('#order-quantity');
  if (quantityInput.validity?.badInput) {
    $('.order-details').open = true;
    showError(new IdeaInputError('Enter a positive whole-number quantity, or leave it blank.', 'quantity'), quantityInput);
    return false;
  }
  try {
    normalizeIdea(readIdea());
    buildEnquiryMessage(readIdea(), readOrder());
    return true;
  } catch (error) {
    if (error.field?.startsWith('details.')) {
      const detailId = error.field.slice('details.'.length);
      const target = $('#detail-' + detailId);
      if (target && $('#extra-fields').contains(target)) {
        target.closest('details').open = true;
      }
      showError(error, target);
      return false;
    }
    const orderIds = { quantity: 'order-quantity', neededBy: 'order-date', budget: 'order-budget', notes: 'order-notes' };
    if (orderIds[error.field]) {
      $('.order-details').open = true;
      showError(error, $('#' + orderIds[error.field]));
      return false;
    }
    showError(error);
    return false;
  }
}

function validEnquiry() {
  clearError();
  if (!validateShapeForm()) return false;
  try {
    currentEnquiry = buildEnquiryMessage(readIdea(), readOrder());
    if (!refreshEnquiry()) throw new IdeaInputError('Check your enquiry details before continuing.', 'enquiry');
    if (!$('#enquiry-stale').hidden) {
      $('#enquiry-stale').scrollIntoView({ block: 'center' });
      announce('Choose whether to update the enquiry or keep your edited wording.');
      return false;
    }
    createMessageHandoff('whatsapp', state.enquiry);
    return true;
  } catch (error) {
    showError(error, $('#enquiry-text'));
    return false;
  }
}

function navigate(step) {
  if (step === 1) {
    displayStep(1);
    return;
  }
  if (!validateDescription()) {
    displayStep(1, { focus: false });
    validateDescription();
    return;
  }
  if (step === 2) {
    displayStep(2);
    return;
  }
  if (step === 3) {
    if (!validateShapeForm()) {
      displayStep(2, { focus: false });
      validateShapeForm();
      return;
    }
    displayStep(3);
  }
}

function selectText(element) {
  element.focus();
  element.select();
  element.setSelectionRange(0, element.value.length);
}

async function copyText(text, element) {
  if (!text.trim()) {
    showError(new Error('Add some text before copying.'), element);
    return false;
  }
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    selectText(element);
    announce('Automatic copying isn’t available. The text is selected—copy it, then use the link below to continue.');
    return false;
  }
}

function reserveTab() {
  try {
    const tab = window.open('about:blank', '_blank');
    if (tab) tab.opener = null;
    return tab;
  } catch {
    return null;
  }
}

async function copyAndOpen(text, url, element, success) {
  saveDraft();
  if (!navigator.clipboard?.writeText) {
    await copyText(text, element);
    return false;
  }
  const copying = copyText(text, element);
  const tab = reserveTab();
  const copied = await copying;
  if (!copied) {
    try { tab?.close(); } catch {}
    return false;
  }
  if (tab) {
    tab.location.replace(url);
    announce(success);
  } else {
    announce('Text copied. Your browser blocked the new tab—use the link below to open it.');
  }
  return true;
}

function askConfirmation({ title, copy, accept, cancel = 'Keep my draft', action }) {
  confirmationAction = action;
  $('#confirm-title').textContent = title;
  $('#confirm-copy').textContent = copy;
  $('#confirm-accept').textContent = accept;
  $('#confirm-cancel').textContent = cancel;
  $('#confirm-dialog').showModal();
  $('#confirm-title').focus();
}

restoreDraft();
fillForm();
if (restored) {
  $('#draft-notice').hidden = false;
  $('#draft-notice').textContent = 'Your saved draft was restored from this browser. You can continue where you left off.';
}
displayStep(state.step, { focus: false });

const today = new Date();
$('#order-date').min = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');

$('#idea-description').addEventListener('input', event => {
  state.rawIdea = event.target.value;
  updateSummary();
  clearError();
  saveDraft();
});

document.querySelectorAll('input[name=category]').forEach(input => {
  input.addEventListener('change', () => {
    state.category = input.value;
    updateSummary();
    renderFields();
    clearError();
    saveDraft();
  });
});

$('#reference-mode').addEventListener('change', event => {
  state.references.miniature = event.target.value;
  saveDraft();
});

$('#describe-form').addEventListener('submit', event => {
  event.preventDefault();
  if (validateDescription()) displayStep(2);
});

$('#shape-form').addEventListener('submit', event => {
  event.preventDefault();
  if (validateShapeForm()) displayStep(3);
});

document.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => navigate(Number(button.dataset.step)));
});

document.querySelectorAll('[data-back]').forEach(button => {
  button.addEventListener('click', () => navigate(Number(button.dataset.back)));
});

for (const [id, key] of [['order-quantity', 'quantity'], ['order-date', 'neededBy'], ['order-budget', 'budget'], ['order-notes', 'notes']]) {
  $('#' + id).addEventListener('input', event => {
    state.order[key] = event.target.value;
    $('#chat-result').hidden = true;
    clearError();
    saveDraft();
  });
}

$('#has-image').addEventListener('change', event => {
  state.hasImage = event.target.checked;
  $('#chat-result').hidden = true;
  refreshEnquiry();
  saveDraft();
});

$('#chat-form').addEventListener('submit', event => {
  event.preventDefault();
  validEnquiry();
});

$('#enquiry-text').addEventListener('input', event => {
  state.enquiry = event.target.value;
  state.enquiryEdited = state.enquiry !== state.generatedEnquiry;
  $('#chat-result').hidden = true;
  clearError();
  saveDraft();
  updateWhatsappLabel();
});

$('#update-enquiry').addEventListener('click', () => {
  try {
    currentEnquiry = buildEnquiryMessage(readIdea(), readOrder());
    state.enquiry = currentEnquiry;
    state.generatedEnquiry = currentEnquiry;
    state.enquiryEdited = false;
    $('#enquiry-text').value = state.enquiry;
    refreshEnquiry();
    announce('Enquiry updated with your current requirements.');
  } catch (error) {
    showError(error);
  }
});

$('#keep-enquiry').addEventListener('click', () => {
  try {
    state.generatedEnquiry = buildEnquiryMessage(readIdea(), readOrder());
    $('#enquiry-stale').hidden = true;
    saveDraft();
    announce('Your edited enquiry is kept. Check that it includes your latest details.');
  } catch (error) {
    showError(error);
  }
});

$('#copy-enquiry').addEventListener('click', async () => {
  if (validEnquiry() && await copyText(state.enquiry, $('#enquiry-text'))) {
    announce('Enquiry copied. Paste it into WhatsApp or Instagram and attach any reference image there.');
  }
});

$('#select-enquiry').addEventListener('click', () => {
  selectText($('#enquiry-text'));
  announce('Enquiry selected. Copy it, then open WhatsApp or Instagram.');
});

document.querySelectorAll('[data-chat]').forEach(button => {
  button.addEventListener('click', async () => {
    if (!validEnquiry()) return;
    const handoff = createMessageHandoff(button.dataset.chat, state.enquiry);
    saveDraft();
    const channelLabel = handoff.channel === 'whatsapp' ? 'WhatsApp' : 'Instagram';
    $('#chat-result').hidden = false;
    $('#chat-fallback').href = handoff.url;

    if (handoff.copyRequired) {
      button.disabled = true;
      const copied = await copyText(handoff.message, $('#enquiry-text'));
      button.disabled = false;
      $('#chat-result-title').textContent = copied ? 'Enquiry copied — open ' + channelLabel : 'Copy & open ' + channelLabel;
      $('#chat-result-copy').textContent = copied
        ? handoff.instructions
        : 'Automatic copying wasn’t available—your enquiry is selected above. Copy it, then open ' + channelLabel + ' below and paste it into the chat.';
      $('#chat-result-ta').hidden = false;
      $('#chat-result-ta').textContent = copied
        ? 'உங்கள் செய்தி நகலெடுக்கப்பட்டது. கீழே உள்ள ' + channelLabel + ' இணைப்பைத் திறந்து செய்தியை ஒட்டவும் (Paste), படத்தையும் இணைக்கவும்.'
        : 'மேலே உள்ள பெட்டியிலிருந்து உங்கள் செய்தியை நகலெடுத்து (Copy), கீழே உள்ள ' + channelLabel + ' இணைப்பைத் திறந்து ஒட்டவும் (Paste).';
      $('#chat-fallback').textContent = 'Open ' + channelLabel + ' & paste ↗';
      announce(copied
        ? 'Enquiry copied. Open ' + channelLabel + ' below and paste it into the chat.'
        : 'Enquiry selected above. Copy it, then open ' + channelLabel + ' below.');
      return;
    }

    $('#chat-result-title').textContent = 'Continue in WhatsApp';
    $('#chat-result-copy').textContent = handoff.instructions;
    $('#chat-result-ta').hidden = true;
    $('#chat-result-ta').textContent = '';
    $('#chat-fallback').textContent = 'Open WhatsApp separately ↗';
    button.disabled = true;
    const tab = reserveTab();
    if (tab) tab.location.replace(handoff.url);
    announce(tab ? handoff.instructions : 'Your browser blocked the new tab. Use Open WhatsApp separately below.');
    button.disabled = false;
  });
});

$('#optional-chatgpt').addEventListener('toggle', event => {
  if (!event.currentTarget.open) return;
  try {
    ensurePrompt({ interactive: true });
  } catch (error) {
    showError(error);
  }
});

$('#prepared-prompt').addEventListener('input', event => {
  state.prompt = event.target.value;
  state.promptEdited = state.prompt !== state.generatedPrompt;
  saveDraft();
});

$('#rebuild-prompt').addEventListener('click', () => {
  try {
    ensurePrompt({ force: true, interactive: true });
  } catch (error) {
    showError(error);
  }
});

$('#prompt-keep').addEventListener('click', () => {
  const result = pendingPrompt;
  pendingPrompt = null;
  $('#prompt-dialog').close();
  if (result) acceptPrompt(result, true);
});

$('#prompt-rebuild').addEventListener('click', () => {
  const result = pendingPrompt;
  pendingPrompt = null;
  $('#prompt-dialog').close();
  if (result) acceptPrompt(result, false);
});

$('#prompt-cancel').addEventListener('click', () => {
  $('#prompt-dialog').close();
  pendingPrompt = null;
});

$('#prompt-close').addEventListener('click', () => {
  $('#prompt-dialog').close();
  pendingPrompt = null;
});

$('#prompt-dialog').addEventListener('close', () => {
  pendingPrompt = null;
});

$('#copy-prompt').addEventListener('click', async () => {
  if (await copyText(state.prompt, $('#prepared-prompt'))) {
    announce('Prompt copied. Paste it into a new ChatGPT chat.');
  }
});

$('#select-prompt').addEventListener('click', () => {
  selectText($('#prepared-prompt'));
  announce('Prompt selected. Copy it, then open ChatGPT.');
});

$('#open-chatgpt').addEventListener('click', async event => {
  const button = event.currentTarget;
  try {
    if (!state.prompt.trim() && !ensurePrompt({ interactive: true })) return;
  } catch (error) {
    showError(error);
    return;
  }
  if (!state.prompt.trim()) {
    showError(new Error('Your prompt is empty. Rebuild it or add your wording before copying.'), $('#prepared-prompt'));
    return;
  }
  button.disabled = true;
  await copyAndOpen(
    state.prompt,
    'https://chatgpt.com/',
    $('#prepared-prompt'),
    'Prompt copied. Paste it in ChatGPT, generate and download your image, then return to this tab.'
  );
  button.disabled = false;
});

$('#download-brief').addEventListener('click', () => {
  clearError();
  try {
    if (!state.prompt.trim()) {
      ensurePrompt({ interactive: false });
    }
    const text = buildDownloadBrief(readIdea(), readOrder(), state.prompt);
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Eleven_Layers_My_Idea.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce('Your text brief has been downloaded.');
  } catch (error) {
    showError(error);
  }
});

$('#reset-draft').addEventListener('click', () => {
  askConfirmation({
    title: 'Clear this draft?',
    copy: 'This clears the idea, details, and edited text saved in this browser.',
    accept: 'Clear draft',
    action: () => {
      state = emptyState();
      try {
        localStorage.removeItem(STORAGE_KEY);
        sessionStorage.removeItem(LEGACY_KEY);
      } catch {}
      $('#draft-notice').hidden = true;
      $('#chat-result').hidden = true;
      fillForm();
      displayStep(1);
      announce('Draft cleared. Start a new idea whenever you’re ready.');
    },
  });
});

document.querySelectorAll('[data-example]').forEach(button => {
  button.addEventListener('click', () => {
    const category = button.dataset.example;
    const apply = () => {
      state = emptyState();
      state.category = category;
      state.rawIdea = SAMPLES[category];
      fillForm();
      displayStep(1);
      $('#idea-description').focus();
      saveDraft();
    };
    if (state.rawIdea.trim()) {
      askConfirmation({
        title: 'Try this example?',
        copy: 'This replaces your current description and details with an example. You can edit it afterward.',
        accept: 'Use example',
        cancel: 'Keep my idea',
        action: apply,
      });
    } else {
      apply();
    }
  });
});

$('#confirm-cancel').addEventListener('click', () => {
  $('#confirm-dialog').close();
  confirmationAction = null;
});

$('#confirm-close').addEventListener('click', () => {
  $('#confirm-dialog').close();
  confirmationAction = null;
});

$('#confirm-accept').addEventListener('click', () => {
  const action = confirmationAction;
  confirmationAction = null;
  $('#confirm-dialog').close();
  action?.();
});

$('#confirm-dialog').addEventListener('close', () => {
  confirmationAction = null;
});

window.addEventListener('pagehide', saveDraft);
