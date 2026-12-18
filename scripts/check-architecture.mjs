#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const errors = [];
const expectedApps = ['customer', 'partner', 'driver', 'admin', 'web', 'api', 'worker'];
const expectedPackages = ['domain', 'contracts', 'database', 'ui', 'design-tokens'];

function readJson(path) {
  try {
    return JSON.parse(readFileSync(join(root, path), 'utf8'));
  } catch (error) {
    errors.push(`Cannot read valid JSON from ${path}: ${error.message}`);
    return null;
  }
}

const rootPackage = readJson('package.json');
const workspace = readFileSync(join(root, 'pnpm-workspace.yaml'), 'utf8');

if (!rootPackage?.packageManager?.startsWith('pnpm@')) {
  errors.push('Root package.json must pin the pnpm package manager.');
}
if (!workspace.includes('apps/*') || !workspace.includes('packages/*')) {
  errors.push('pnpm-workspace.yaml must include apps/* and packages/*.');
}

const manifests = new Map();
for (const [kind, names] of [
  ['apps', expectedApps],
  ['packages', expectedPackages],
]) {
  for (const name of names) {
    const directory = join(kind, name);
    const manifestPath = `${directory}/package.json`;
    if (!existsSync(join(root, directory))) {
      errors.push(`Missing required workspace directory: ${directory}`);
      continue;
    }
    if (!existsSync(join(root, manifestPath))) {
      errors.push(`Missing workspace manifest: ${manifestPath}`);
      continue;
    }
    const manifest = readJson(manifestPath);
    if (manifest?.name) manifests.set(manifest.name, { kind, name, manifestPath, manifest });
    else errors.push(`Workspace manifest has no package name: ${manifestPath}`);
  }
}

for (const { kind, name, manifestPath, manifest } of manifests.values()) {
  const sections = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];
  for (const section of sections) {
    for (const [dependency, version] of Object.entries(manifest[section] ?? {})) {
      if (typeof version !== 'string' || !version.startsWith('workspace:')) continue;

      const target = manifests.get(dependency);
      if (!target) {
        errors.push(
          `${manifestPath}: ${dependency} uses workspace protocol but is not a declared HOP workspace.`,
        );
        continue;
      }
      if (kind === 'packages' && target.kind === 'apps') {
        errors.push(
          `${manifestPath}: shared packages must not depend on application ${dependency}.`,
        );
      }
      if (kind === 'apps' && target.kind === 'apps') {
        errors.push(
          `${manifestPath}: applications must not depend directly on other applications (${dependency}).`,
        );
      }
    }
  }
}

if (errors.length) {
  console.error('HOP architecture checks failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log('HOP architecture checks passed.');
  console.log(
    `Validated ${expectedApps.length} applications and ${expectedPackages.length} shared packages.`,
  );
}
