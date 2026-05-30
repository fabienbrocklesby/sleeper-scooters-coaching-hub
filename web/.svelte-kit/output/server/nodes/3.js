import * as server from '../entries/pages/coach/_layout.server.ts.js';

export const index = 3;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/coach/_layout.svelte.js')).default;
export { server };
export const server_id = "src/routes/coach/+layout.server.ts";
export const imports = ["_app/immutable/nodes/3.rIFrSwef.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/DWZBI8e1.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D87AJbJt.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/EdTUn7Do.js","_app/immutable/chunks/tNo8JqT2.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/2zzCXQHw.js"];
export const stylesheets = ["_app/immutable/assets/3.DXijcIxs.css"];
export const fonts = [];
