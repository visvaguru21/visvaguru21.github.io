export const PROMPT_VERSION = 'eleven-layers-concept/1.0.0';
export const PROVIDER = Object.freeze({ id: 'chatgpt', label: 'ChatGPT', url: 'https://chatgpt.com/' });

export const LIMITS = Object.freeze({
  rawIdea: 4000,
  detail: 500,
  prompt: 20000,
});

export const COMMON_FIELDS = Object.freeze([
  { id: 'size', label: 'Approximate size and units' },
  { id: 'colour', label: 'Colour' },
  { id: 'style', label: 'Visual style' },
  { id: 'personalisation', label: 'Personalisation or exact text' },
  { id: 'mustKeep', label: 'Details that must stay the same' },
  { id: 'avoid', label: 'Things to avoid' },
]);

export const TEMPLATES = Object.freeze({
  miniature: {
    label: 'Miniature or figurine',
    fields: [
      { id: 'subject', label: 'Person, couple, pet, or fictional character' },
      { id: 'pose', label: 'Pose' },
      { id: 'clothing', label: 'Clothing and accessories' },
      { id: 'baseText', label: 'Exact text for the base' },
    ],
    guidance: [
      'Show the complete figure with a stable base and a physically supported pose.',
      'Keep delicate accessories visually connected and robust enough for a studio to assess.',
      'Preserve the customer’s requested clothing, pose, and exact base text.',
    ],
  },
  vase: {
    label: 'Vase or planter',
    fields: [
      { id: 'intendedUse', label: 'Decorative use, dried flowers, plants, or water use' },
      { id: 'opening', label: 'Opening or neck preference' },
      { id: 'surfacePattern', label: 'Surface pattern' },
    ],
    guidance: [
      'Show a coherent vessel with a visible opening and a stable base.',
      'Keep ornamental parts connected to the vessel and clearly show its silhouette.',
      'Treat water use, drainage, material choice, and any liner as requirements for studio review; do not imply tested watertightness.',
    ],
  },
  gift: {
    label: 'Gift or return gift',
    fields: [
      { id: 'occasion', label: 'Occasion' },
      { id: 'recipient', label: 'Recipient or audience' },
      { id: 'giftFunction', label: 'Purpose of the gift' },
    ],
    guidance: [
      'Show one complete gift concept that expresses the customer’s occasion and intended use.',
      'Use a coherent physical form suitable for later modelling, with exact customer text only where requested.',
      'Keep personalization legible and do not introduce extra names, dates, or logos.',
    ],
  },
  business: {
    label: 'Business branding & 3D signage',
    fields: [
      { id: 'shopOrBrandName', label: 'Shop, clinic, or brand name' },
      { id: 'mountOrSurface', label: 'Mounting surface or desk placement' },
      { id: 'letteringStyle', label: 'Lettering or logo style' },
    ],
    guidance: [
      'Confirm mounting surface and overall width in centimetres.',
      'Share vector logo files (SVG/PDF) or clear front photos directly in WhatsApp chat.',
      'Preserve exact brand spelling and logo proportions without inventing extra emblems or text.',
    ],
  },
  accessory: {
    label: 'Desk or home accessory',
    fields: [
      { id: 'function', label: 'What it should hold or do' },
      { id: 'fittingDimensions', label: 'Dimensions of anything it must fit' },
      { id: 'mounting', label: 'How it stands, hangs, or attaches' },
    ],
    guidance: [
      'Show the functional opening, holder, or attachment clearly.',
      'Use the customer’s fitting measurements exactly; do not invent an interface size or a load rating.',
      'Show a stable and physically coherent object for the studio to assess.',
    ],
  },
  custom: {
    label: 'Original custom idea',
    fields: [
      { id: 'purpose', label: 'What the object is for' },
      { id: 'features', label: 'Important functional or visual features' },
    ],
    guidance: [
      'Preserve the original idea and show one coherent physical object.',
      'Make the requested functional and visual features clearly visible.',
      'Identify critical ambiguities in the object or function before inventing details.',
    ],
  },
});

export const REFERENCE_MODES = Object.freeze(['unspecified', 'will_attach', 'fictional']);

export const SAMPLES = Object.freeze({
  miniature: 'A miniature of me in my graduation gown, smiling and holding a book. I’d like my name on the base.',
  vase: 'A sage-green spiral vase for dried flowers, about 20 cm tall, with a wide, stable base.',
  business: 'A 3D wall logo for our bakery "Dhee Cakes", about 40 cm wide, in matte black and warm cream with clean raised lettering.',
  accessory: 'A small desk organiser for my pens and phone, with a curved shape and my name on the front.',
});

export const PLACEHOLDERS = Object.freeze({
  size: 'For example, about 20 cm tall',
  colour: 'A colour or a combination you like',
  style: 'Minimal, playful, sculptural…',
  personalisation: 'Exact spelling, names, or text',
  mustKeep: 'The details that matter most',
  avoid: 'Anything you don’t want',
  subject: 'One person, a couple, a pet…',
  pose: 'Standing, seated, holding something…',
  clothing: 'Clothes and accessories you have in mind',
  baseText: 'Exact spelling for the base',
  intendedUse: 'Dried flowers, a plant, or decorative use…',
  opening: 'Wide, narrow, or a shape you have in mind',
  surfacePattern: 'Spiral, smooth, ribbed…',
  occasion: 'A birthday, a wedding, a celebration…',
  recipient: 'Who is it for?',
  giftFunction: 'A keepsake, a magnet, a name keychain…',
  shopOrBrandName: 'Exact spelling of your shop, clinic, or brand',
  mountOrSurface: 'Wall, reception desk, glass door, or freestanding…',
  letteringStyle: 'Raised 3D letters, layered logo badge, bold or minimal…',
  function: 'What should it hold or help you do?',
  fittingDimensions: 'Include measurements and units, if known',
  mounting: 'Freestanding, on a wall, attached…',
  purpose: 'What is the object for?',
  features: 'Describe the features you imagine',
});
