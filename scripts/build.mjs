import { cp, mkdir, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
await cp('src/app.ts', 'dist/app.js');
await cp('src/domain.ts', 'dist/domain.js');
console.log('Built static prototype in dist/.');
