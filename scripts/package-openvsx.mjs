import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const manifestPath = new URL('../package.json', import.meta.url);
const original = await readFile(manifestPath, 'utf8');
const manifest = JSON.parse(original);

if (manifest.publisher !== 'KorczakTechnologiesBR') {
  throw new Error('Publisher original do pacote VS Code não corresponde ao esperado.');
}

try {
  manifest.publisher = 'korczaktechnologies';
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

  const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const result = spawnSync(command, ['vsce', 'package', '--out', 'nbx-language-openvsx.vsix'], {
    cwd: new URL('..', import.meta.url),
    stdio: 'inherit'
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error('Falha ao gerar o pacote Open VSX (código ' + result.status + ').');
  }
} finally {
  await writeFile(manifestPath, original);
}
