import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, normalize } from 'node:path';

const port = Number(process.env.PORT || 4173);
const types = { '.css': 'text/css', '.js': 'text/javascript', '.html': 'text/html' };
const root = normalize(join(process.cwd(), 'dist'));
const server = createServer(async (request, response) => {
  const path = request.url === '/' ? '/index.html' : request.url.split('?')[0];
  const target = normalize(join(root, path));
  if (!target.startsWith(root)) {
    response.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const file = await readFile(target);
    await stat(target);
    const extension = target.slice(target.lastIndexOf('.'));
    response.writeHead(200, { 'Content-Type': `${types[extension] || 'application/octet-stream'}; charset=utf-8` });
    response.end(file);
  } catch {
    response.writeHead(404).end('Not found');
  }
});

server.listen(port, () => console.log(`ProofFlow is running at http://localhost:${port}`));
