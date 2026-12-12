import { resolve,dirname,join } from 'node:path';
import { pathToFileURL,fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

export const base=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export const source=join(base,'modules','workout-motion');
export const devTool=createRequire(import.meta.url);
export async function runtime(){
  const h2=await import(pathToFileURL(join(source,'dist/h2.js')));
  const {renderCharacter}=await import(pathToFileURL(join(source,'dist/review.js')));
  return {renderSvg:h2.renderSvg,renderCharacter};
}
