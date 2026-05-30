import * as server from '../entries/pages/admin/lessons/_page.server.ts.js';

export const index = 8;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/admin/lessons/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/admin/lessons/+page.server.ts";
export const imports = ["_app/immutable/nodes/8.Je9WCwk_.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/QLOidMQu.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/EdTUn7Do.js"];
export const stylesheets = [];
export const fonts = [];
