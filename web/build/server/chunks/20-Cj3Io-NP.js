import { fail } from '@sveltejs/kit';
import { a as api } from './api-CYgxWxVs.js';
import './shared-server-C3WdcJCQ.js';

const load = async ({ params }) => {
  try {
    const request = await api.getFriendGroupRequest(params.shareCode);
    return { request, error: null };
  } catch {
    return { request: null, error: "Request not found." };
  }
};
const actions = {
  signup: async ({ params, request }) => {
    const formData = await request.formData();
    const parentName = formData.get("parentName")?.trim();
    const parentEmail = formData.get("parentEmail")?.trim();
    const childName = formData.get("childName")?.trim();
    const childAgeRaw = formData.get("childAge");
    const notes = formData.get("notes")?.trim() || void 0;
    const childAge = childAgeRaw ? parseInt(childAgeRaw, 10) : void 0;
    if (!parentName || !parentEmail || !childName) {
      return fail(400, { error: "Name, email, and child name are required." });
    }
    try {
      await api.joinFriendGroup(params.shareCode, { parentName, parentEmail, childName, childAge, notes });
      return { joined: true };
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : "Failed to join. Please try again." });
    }
  }
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
  __proto__: null,
  actions: actions,
  load: load
});

const index = 20;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DrrmgwDi.js')).default;
const server_id = "src/routes/request/[shareCode]/+page.server.ts";
const imports = ["_app/immutable/nodes/20.D28xBOsv.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/C2YB2a24.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/chunks/DWiLQyNl.js","_app/immutable/chunks/B7LUG10N.js"];
const stylesheets = ["_app/immutable/assets/20.DpPKTxFY.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=20-Cj3Io-NP.js.map
