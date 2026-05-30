import { redirect, fail } from '@sveltejs/kit';
import { a as api } from './api-CYgxWxVs.js';
import './shared-server-C3WdcJCQ.js';

const load = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== "coach") redirect(302, "/login");
  const cookie = cookies.get("session") ?? "";
  return await api.getCoachSkateparks(cookie);
};
const actions = {
  addPark: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== "coach") redirect(302, "/login");
    const cookie = cookies.get("session") ?? "";
    const data = await request.formData();
    const name = data.get("name")?.trim();
    if (!name) return fail(400, { error: "Park name is required." });
    try {
      await api.createCoachSkatepark(name, cookie);
      return { success: "Park added." };
    } catch (e) {
      return fail(500, { error: String(e) });
    }
  },
  deletePark: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== "coach") redirect(302, "/login");
    const cookie = cookies.get("session") ?? "";
    const data = await request.formData();
    const id = data.get("id");
    if (!id) return fail(400, { error: "ID required." });
    try {
      await api.deleteCoachSkatepark(id, cookie);
      return { success: "Park removed." };
    } catch (e) {
      return fail(500, { error: String(e) });
    }
  },
  setExclusions: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== "coach") redirect(302, "/login");
    const cookie = cookies.get("session") ?? "";
    const data = await request.formData();
    const rawExclusions = data.getAll("exclusion");
    const exclusions = rawExclusions.map((e) => {
      const [day, parkId] = e.split(":");
      return { dayOfWeek: parseInt(day, 10), skateparkId: parkId };
    }).filter((e) => !isNaN(e.dayOfWeek) && e.skateparkId);
    try {
      await api.setCoachSkateparkExclusions(exclusions, cookie);
      return { success: "Schedule saved." };
    } catch (e) {
      return fail(500, { error: String(e) });
    }
  }
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
  __proto__: null,
  actions: actions,
  load: load
});

const index = 15;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-C97s6XnB.js')).default;
const server_id = "src/routes/coach/parks/+page.server.ts";
const imports = ["_app/immutable/nodes/15.BrMXy_8S.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/QLOidMQu.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/C2YB2a24.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/chunks/DWiLQyNl.js"];
const stylesheets = ["_app/immutable/assets/15.BdxehiV_.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=15-ByEyM4hd.js.map
