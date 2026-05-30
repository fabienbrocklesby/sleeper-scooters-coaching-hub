import * as server from '../entries/pages/admin/coaches/_id_/_page.server.ts.js';

export const index = 7;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/admin/coaches/_id_/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/admin/coaches/[id]/+page.server.ts";
export const imports = ["_app/immutable/nodes/7.k7sQJBn2.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/QLOidMQu.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/C2YB2a24.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/chunks/DWiLQyNl.js"];
export const stylesheets = ["_app/immutable/assets/7.Boc7zBhG.css"];
export const fonts = [];
