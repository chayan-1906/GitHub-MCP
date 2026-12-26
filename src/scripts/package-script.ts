import { platform } from 'os';
import { execSync } from 'child_process';

const isMacOS = platform() === 'darwin';

const targets = isMacOS
    // ? 'node26-macos-arm64,node26-win-x64'
    ? 'node26-macos-arm64'
    : 'node26-win-x64';

const cmd = `npm run build && npm run bundle && pkg build/index.js --target ${targets} --output dist/github`;

execSync(cmd, {stdio: 'inherit'});
