import * as server from '../entries/pages/admin/skateparks/_page.server.ts.js';

export const index = 9;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/admin/skateparks/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/admin/skateparks/+page.server.ts";
export const imports = ["_app/immutable/nodes/9.CWG1ehzT.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/69_IOA4Y.js","_app/immutable/chunks/DIeogL5L.js"];
export const stylesheets = [];
export const fonts = [];
