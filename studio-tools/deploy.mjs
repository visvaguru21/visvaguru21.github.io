import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const DEFAULT_PROJECT = 'elevenlayers3d-studio';
const DEFAULT_BASE_URL = `https://${DEFAULT_PROJECT}.pages.dev`;
const DEFAULT_GOATCOUNTER = 'elevenlayers3d';

function parseArgs(argv) {
  let dryRun = false;
  let projectName = process.env.CF_PAGES_PROJECT || DEFAULT_PROJECT;
  let baseUrl = process.env.SITE_BASE_URL || '';
  let goatcounter = process.env.GOATCOUNTER_CODE ?? DEFAULT_GOATCOUNTER;
  let branch = 'main';

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--project-name' && argv[i + 1]) {
      projectName = argv[++i];
    } else if (arg.startsWith('--project-name=')) {
      projectName = arg.slice('--project-name='.length);
    } else if (arg === '--base-url' && argv[i + 1]) {
      baseUrl = argv[++i];
    } else if (arg.startsWith('--base-url=')) {
      baseUrl = arg.slice('--base-url='.length);
    } else if (arg === '--goatcounter' && argv[i + 1]) {
      goatcounter = argv[++i];
    } else if (arg.startsWith('--goatcounter=')) {
      goatcounter = arg.slice('--goatcounter='.length);
    } else if (arg === '--branch' && argv[i + 1]) {
      branch = argv[++i];
    } else if (arg.startsWith('--branch=')) {
      branch = arg.slice('--branch='.length);
    } else {
      throw Error('Usage: node studio-tools/deploy.mjs [--dry-run] [--project-name <name>] [--base-url <url>] [--goatcounter <code>] [--branch <name>]');
    }
  }

  return {
    dryRun,
    projectName: projectName.trim(),
    baseUrl: (baseUrl || `https://${projectName.trim()}.pages.dev`).trim(),
    goatcounter: goatcounter.trim(),
    branch: branch.trim(),
  };
}

const { dryRun, projectName, baseUrl, goatcounter, branch } = parseArgs(process.argv.slice(2));
const testsDir = path.join(root, 'studio-tools');
const testFiles = readdirSync(testsDir)
  .filter(name => name.endsWith('.test.mjs'))
  .sort()
  .map(name => path.join('studio-tools', name));

console.log(`1/3 Running ${testFiles.length} test files...`);
execFileSync(process.execPath, ['--test', ...testFiles], { cwd: root, stdio: 'inherit' });

console.log(`2/3 Building _site for ${baseUrl}${goatcounter ? ` (GoatCounter: ${goatcounter})` : ''}...`);
execFileSync(process.execPath, ['studio-tools/package.mjs', '--base-url', baseUrl], {
  cwd: root,
  env: { ...process.env, GOATCOUNTER_CODE: goatcounter },
  stdio: 'inherit',
});

if (dryRun) {
  console.log(`3/3 Dry run complete: _site ready for Cloudflare Pages project "${projectName}" (${baseUrl}).`);
  process.exit(0);
}

const wranglerArgs = [
  '--yes',
  'wrangler',
  'pages',
  'deploy',
  '_site',
  '--project-name',
  projectName,
];
if (branch) wranglerArgs.push('--branch', branch);

console.log(`3/3 Deploying _site to Cloudflare Pages "${projectName}"...`);
execFileSync('npx', wranglerArgs, {
  cwd: root,
  env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' },
  stdio: 'inherit',
});
