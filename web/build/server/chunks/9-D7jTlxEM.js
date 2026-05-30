import { redirect } from '@sveltejs/kit';

const load = async () => {
  redirect(302, "/admin");
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
  __proto__: null,
  load: load
});

const index = 9;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-D-vLhrzB.js')).default;
const server_id = "src/routes/admin/skateparks/+page.server.ts";
const imports = ["_app/immutable/nodes/9.CWG1ehzT.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/69_IOA4Y.js","_app/immutable/chunks/DIeogL5L.js"];
const stylesheets = [];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=9-D7jTlxEM.js.map
