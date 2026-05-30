import { redirect, fail } from '@sveltejs/kit';
import { a as api } from './api-CYgxWxVs.js';
import './shared-server-C3WdcJCQ.js';

const load = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== "coach") {
    redirect(302, "/login");
  }
  const cookie = cookies.get("session") ?? "";
  const [availability, { parks, exclusions }] = await Promise.all([
    api.getMyAvailability(cookie),
    api.getCoachSkateparks(cookie)
  ]);
  return { availability, parks, exclusions };
};
const actions = {
  default: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== "coach") {
      redirect(302, "/login");
    }
    const cookie = cookies.get("session") ?? "";
    const formData = await request.formData();
    const slotsJson = formData.get("slots");
    const exclusionsJson = formData.get("exclusions");
    let slots;
    let exclusions = [];
    try {
      slots = JSON.parse(slotsJson);
      if (exclusionsJson) exclusions = JSON.parse(exclusionsJson);
    } catch {
      return fail(400, { error: "Invalid data." });
    }
    try {
      await Promise.all([
        api.setMyAvailability(slots, cookie),
        api.setCoachSkateparkExclusions(exclusions, cookie)
      ]);
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : "Failed to save availability." });
    }
    return { success: true };
  }
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
  __proto__: null,
  actions: actions,
  load: load
});

const index = 12;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-ukwdb59V.js')).default;
const server_id = "src/routes/coach/availability/+page.server.ts";
const imports = ["_app/immutable/nodes/12.C5Gc1LBE.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/QLOidMQu.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/C2YB2a24.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/chunks/DWiLQyNl.js","_app/immutable/chunks/EdTUn7Do.js","_app/immutable/chunks/xnASv88I.js"];
const stylesheets = ["_app/immutable/assets/12.EYHPdpPk.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=12-CdgoGttW.js.map
