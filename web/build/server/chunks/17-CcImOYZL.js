import { redirect, fail } from '@sveltejs/kit';
import { a as api } from './api-CYgxWxVs.js';
import './shared-server-C3WdcJCQ.js';

const load = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== "coach") redirect(302, "/login");
  const cookie = cookies.get("session") ?? "";
  const requests = await api.getMyFriendGroupRequests(cookie);
  return { requests };
};
const actions = {
  approve: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== "coach") redirect(302, "/login");
    const cookie = cookies.get("session") ?? "";
    const formData = await request.formData();
    const id = formData.get("id");
    try {
      await api.approveFriendGroupRequest(id, cookie);
      return { success: "approved" };
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : "Failed to approve." });
    }
  },
  reject: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== "coach") redirect(302, "/login");
    const cookie = cookies.get("session") ?? "";
    const formData = await request.formData();
    const id = formData.get("id");
    try {
      await api.rejectFriendGroupRequest(id, cookie);
      return { success: "rejected" };
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : "Failed to reject." });
    }
  }
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
  __proto__: null,
  actions: actions,
  load: load
});

const index = 17;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-tAaT1Xc5.js')).default;
const server_id = "src/routes/coach/requests/+page.server.ts";
const imports = ["_app/immutable/nodes/17.BC_6pEzp.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/QLOidMQu.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/C2YB2a24.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/chunks/DWiLQyNl.js","_app/immutable/chunks/EdTUn7Do.js"];
const stylesheets = ["_app/immutable/assets/17.BkmbR81j.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=17-CcImOYZL.js.map
