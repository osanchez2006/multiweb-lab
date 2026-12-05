import { constants } from 'node:fs';
import { copyFile, mkdir, readFile, readdir, rmdir, unlink, writeFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readProduct } from './template/scripts/config.mjs';

const template = fileURLToPath(new URL('./template/', import.meta.url));
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

export async function scaffold(configuration, destination) {
  const product = readProduct(JSON.parse(await readFile(configuration, 'utf8')));
  const target = resolve(destination);
  const createdFiles = [];
  const createdDirectories = [];
  const manifest = JSON.parse(await readFile(join(template, 'package.json'), 'utf8'));
  const lock = JSON.parse(await readFile(join(template, 'package-lock.json'), 'utf8'));
  manifest.name = lock.name = lock.packages[''].name = product.slug;
  const worker = JSON.parse(await readFile(join(template, 'wrangler.jsonc'), 'utf8'));
  worker.name = product.workerName;

  const replacements = new Map([
    ['toolkit.config.json', json(product)],
    ['package.json', json(manifest)],
    ['package-lock.json', json(lock)],
    ['wrangler.jsonc', json(worker)],
  ]);

  async function copyDirectory(source, output) {
    await mkdir(output);
    createdDirectories.push(output);
    for (const entry of await readdir(source, { withFileTypes: true })) {
      const sourcePath = join(source, entry.name);
      const outputPath = join(output, entry.name);
      if (entry.isDirectory()) {
        await copyDirectory(sourcePath, outputPath);
        continue;
      }
      if (!entry.isFile()) throw new Error(`Unexpected template entry: ${entry.name}`);
      const key = relative(template, sourcePath).replaceAll('\\', '/');
      if (replacements.has(key)) {
        await writeFile(outputPath, replacements.get(key), { flag: 'wx' });
        replacements.delete(key);
      } else {
        await copyFile(sourcePath, outputPath, constants.COPYFILE_EXCL);
      }
      createdFiles.push(outputPath);
    }
  }

  try {
    await copyDirectory(template, target);
    for (const [file, contents] of replacements) {
      const outputPath = join(target, file);
      await writeFile(outputPath, contents, { flag: 'wx' });
      createdFiles.push(outputPath);
    }
  } catch (error) {
    for (const path of createdFiles.reverse()) await unlink(path).catch(() => {});
    for (const path of createdDirectories.reverse()) await rmdir(path).catch(() => {});
    throw error;
  }
  return target;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [configuration, destination, extra] = process.argv.slice(2);
  if (!configuration || !destination || extra) {
    console.error('Usage: node platform/scaffold.mjs <product.json> <new-directory>');
    process.exitCode = 1;
  } else {
    try {
      const generated = await scaffold(configuration, destination);
      console.log(`Generated ${generated}. Recommended start: npm ci, then npm run dev.`);
    } catch (error) {
      console.error(`Scaffold failed: ${error.message}`);
      process.exitCode = 1;
    }
  }
}
