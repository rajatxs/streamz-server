#!/usr/bin/env node
import { Command } from 'commander';
import { readFileSync } from 'fs';
import { join } from 'path';
import { startCommand } from './start.js';
import { createUserCommand } from './create-user.js';

const cmd = new Command('streamz');
Reflect.set(global, 'config', {});

/**
 * Returns the version of the package
 * @returns {string}
 */
function getVersion() {
    const raw = readFileSync(join(import.meta.dirname, '..', 'package.json'), 'utf8');
    const packageConfig = JSON.parse(raw);
    return packageConfig.version;
}

(function () {
    cmd.version(getVersion(), '-v, --version');
    cmd.description('Streamz media server');
    cmd.addCommand(startCommand);
    cmd.addCommand(createUserCommand);
    cmd.parse();
})();

export { cmd };
