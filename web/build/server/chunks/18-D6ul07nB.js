import { a as api } from './api-CYgxWxVs.js';
import { error } from '@sveltejs/kit';
import './shared-server-C3WdcJCQ.js';

const load = async ({ params, cookies }) => {
  const session = cookies.get("session");
  try {
    const coach = await api.getCoach(params.id, session);
    const minDays = coach.bookingWindowMinDays ?? 1;
    const maxDays = coach.bookingWindowMaxDays ?? 30;
    const fromDate = new Date(Date.now() + minDays * 864e5);
    const toDate = new Date(Date.now() + maxDays * 864e5);
    const slotDays = await api.getSlots(
      params.id,
      fromDate.toISOString().split("T")[0],
      toDate.toISOString().split("T")[0],
      session
    );
    return { coach, slotDays };
  } catch {
    error(404, "Coach not found");
  }
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
  __proto__: null,
  load: load
});

const index = 18;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Eg_fnYJK.js')).default;
const server_id = "src/routes/coaches/[id]/+page.server.ts";
const imports = ["_app/immutable/nodes/18.kB6xO3ax.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/QLOidMQu.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/DWiLQyNl.js","_app/immutable/chunks/EdTUn7Do.js","_app/immutable/chunks/xnASv88I.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/chunks/2zzCXQHw.js"];
const stylesheets = ["_app/immutable/assets/18.DTb-5Tpf.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=18-D6ul07nB.js.map
