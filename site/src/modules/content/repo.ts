// Where the docs come from. Next and Vitest both run with the cwd set to site/, so the repo root
// is its parent. Read at build time only; nothing here ships to the browser.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const REPO_ROOT = resolve(process.cwd(), '..');
export const GITHUB_BLOB = 'https://github.com/RohanGau/frontend-architecture-lab/blob/main';

if (!existsSync(join(REPO_ROOT, 'docs/TRACKER.md'))) {
  throw new Error(`content: docs/TRACKER.md not found under ${REPO_ROOT}; run from site/`);
}

export const readRepoFile = (path: string): string => readFileSync(join(REPO_ROOT, path), 'utf8');
export const repoFileExists = (path: string): boolean => existsSync(join(REPO_ROOT, path));
export const listRepoDir = (path: string): string[] =>
  existsSync(join(REPO_ROOT, path)) ? readdirSync(join(REPO_ROOT, path)).sort() : [];
/** Reads a path relative to the repo root, or an absolute path (LEARNING_RELEASE_FILE). */
export const readPath = (path: string): string => readFileSync(resolve(REPO_ROOT, path), 'utf8');
