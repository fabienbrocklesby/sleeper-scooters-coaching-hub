import * as server from '../entries/pages/coach/_page.server.ts.js';

export const index = 11;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/coach/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/coach/+page.server.ts";
export const imports = ["_app/immutable/nodes/11.BU1p06Pu.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/QLOidMQu.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/EdTUn7Do.js","_app/immutable/chunks/CmcWwFvf.js"];
export const stylesheets = ["_app/immutable/assets/11.Cg1YDfwQ.css"];
export const fonts = [];
