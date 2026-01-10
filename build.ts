// This file will copy the UI to the dist directory for Netlify static hosting
import { mkdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';

const src = join(__dirname, 'ui', 'index.html');
const destDir = join(__dirname, 'dist');
const dest = join(destDir, 'index.html');

mkdirSync(destDir, { recursive: true });
copyFileSync(src, dest);

console.log('UI copied to dist/ for Netlify deploy.');
