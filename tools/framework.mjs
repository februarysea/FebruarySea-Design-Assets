import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {base,devTool} from './source.mjs';
import {framework} from '../science/framework.mjs';
const svg=framework();
await writeFile(join(base,'examples/framework.svg'),svg+'\n');
// The checked-in preview includes Chinese glyphs that may be missing on CI hosts.
if (process.argv.includes('--poster')) await devTool('sharp')(Buffer.from(svg)).png().toFile(join(base,'gallery/framework.png'));
