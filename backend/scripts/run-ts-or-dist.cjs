const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const target = process.argv[2];
if (!target) {
  console.error('Usage: node scripts/run-ts-or-dist.cjs <relative-module-path>');
  process.exit(1);
}

const distFile = path.join(__dirname, '..', 'dist', `${target}.js`);
const srcFile = path.join(__dirname, '..', 'src', `${target}.ts`);

if (process.env.NODE_ENV === 'production' && fs.existsSync(distFile)) {
  const res = spawnSync(process.execPath, [distFile], { stdio: 'inherit' });
  process.exit(res.status ?? 1);
}

if (fs.existsSync(srcFile)) {
  const tsNodeBin = path.join(
    __dirname,
    '..',
    'node_modules',
    'ts-node',
    'dist',
    'bin.js',
  );
  const res = spawnSync(
    process.execPath,
    [tsNodeBin, '-r', 'tsconfig-paths/register', srcFile],
    { stdio: 'inherit' },
  );
  process.exit(res.status ?? 1);
}

if (fs.existsSync(distFile)) {
  const res = spawnSync(process.execPath, [distFile], { stdio: 'inherit' });
  process.exit(res.status ?? 1);
}

console.error(`Could not find ${srcFile} or ${distFile}`);
process.exit(1);
