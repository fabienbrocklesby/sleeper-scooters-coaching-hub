import { redirect } from '@sveltejs/kit';

const load = async ({ locals }) => {
  if (!locals.user || locals.user.role !== "admin") {
    redirect(302, "/login");
  }
  return {};
};

var _layout_server_ts = /*#__PURE__*/Object.freeze({
  __proto__: null,
  load: load
});

const index = 2;
let component_cache;
const component = async () => component_cache ??= (await import('./_layout.svelte-BnFPc7-r.js')).default;
const server_id = "src/routes/admin/+layout.server.ts";
const imports = ["_app/immutable/nodes/2.DrDb1p5t.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/DWZBI8e1.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D87AJbJt.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/EdTUn7Do.js","_app/immutable/chunks/tNo8JqT2.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/2zzCXQHw.js"];
const stylesheets = ["_app/immutable/assets/2.BnquvIJt.css"];
const fonts = [];

export { component, fonts, imports, index, _layout_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=2-BhOj3HuR.js.map
