// Build as self-contained ESM so the API can be used without the original worktree.
import {renderSvg} from 'h2-source';
import {renderCharacter} from 'character-source';
import {createLibrary} from '../foundations/library.mjs';
import {createScene,asset,human,platform,arrow} from '../scenes/index.mjs';
import {styles} from '../foundations/renderer.mjs';
import {themes} from '../foundations/themes.mjs';
export const library=createLibrary(__CATALOG__,{renderSvg,renderCharacter});
export const scene=options=>createScene(library,options);
export {createScene,asset,human,platform,arrow,styles,themes};
export {pixelScene} from '../foundations/pixel.mjs';
