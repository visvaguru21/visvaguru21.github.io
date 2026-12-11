#!/usr/bin/env node
/**
 * Responsive Parallax Asset Optimizer for Eleven Layers Studio.
 * Reads PNG masters from design-assets/masters/, generates responsive WebP
 * (and AVIF for opaque backdrops via libsvtav1) into assets/parallax/, and writes
 * assets/parallax/manifest.json. Zero npm dependencies (uses local cwebp + ffmpeg).
 */

import { execFileSync } from 'node:child_process';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const MASTERS = path.join(ROOT, 'design-assets', 'masters');
const OUT = path.join(ROOT, 'assets', 'parallax');

const TARGET_SPEC = {
  'hero-concept.png': { alpha: false, widths: [1024, 1280, 1920] },
};

function readPngInfo(buf) {
  if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    throw new Error('Not a valid PNG file.');
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const colorType = buf.readUInt8(25);
  return { width, height, hasAlpha: colorType === 4 || colorType === 6 };
}

async function main() {
  const files = (await readdir(MASTERS)).filter(name => TARGET_SPEC[name]).sort();
  if (!files.length) {
    throw new Error('No master hero-concept.png found in design-assets/masters/.');
  }

  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const manifest = { generatedAt: new Date().toISOString(), layers: {} };

  for (const filename of files) {
    const src = path.join(MASTERS, filename);
    const spec = TARGET_SPEC[filename];
    const info = readPngInfo(await readFile(src));
    const slug = filename.replace(/\.png$/i, '');
    const widths = [...new Set(spec.widths.filter(w => w <= info.width))];
    if (!widths.length) widths.push(info.width);

    const webp = [];
    const avif = [];

    for (const w of widths) {
      const h = Math.round((info.height * w) / info.width);
      const webpName = `${slug}-${w}w.webp`;
      const webpOut = path.join(OUT, webpName);
      execFileSync(
        'cwebp',
        ['-quiet', '-q', spec.alpha ? '90' : '86', '-alpha_q', '95', '-m', '6', '-resize', String(w), '0', src, '-o', webpOut],
        { stdio: 'inherit' },
      );
      webp.push({
        width: w,
        height: h,
        path: `assets/parallax/${webpName}`,
        bytes: (await stat(webpOut)).size,
      });

      if (!spec.alpha) {
        const avifName = `${slug}-${w}w.avif`;
        const avifOut = path.join(OUT, avifName);
        const evenH = h % 2 === 0 ? h : h + 1;
        execFileSync(
          'ffmpeg',
          [
            '-y', '-loglevel', 'error', '-i', src,
            '-vf', `scale=${w}:${evenH}:flags=lanczos`,
            '-c:v', 'libsvtav1', '-crf', '28', '-preset', '6', '-pix_fmt', 'yuv420p',
            '-frames:v', '1', avifOut,
          ],
          { stdio: 'inherit' },
        );
        avif.push({
          width: w,
          height: evenH,
          path: `assets/parallax/${avifName}`,
          bytes: (await stat(avifOut)).size,
        });
      }
    }

    manifest.layers[slug] = {
      masterWidth: info.width,
      masterHeight: info.height,
      alpha: spec.alpha,
      webp,
      avif,
    };
    console.log(`Optimized ${slug}: master ${info.width}x${info.height} -> ${widths.join(', ')}w`);
  }

  await writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log('Wrote assets/parallax/manifest.json');
}

main().catch(err => {
  console.error(err.message);
  process.exitCode = 1;
});
