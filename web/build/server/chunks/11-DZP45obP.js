import { redirect } from '@sveltejs/kit';
import { a as api } from './api-CYgxWxVs.js';
import './shared-server-C3WdcJCQ.js';

const load = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== "coach") {
    redirect(302, "/login");
  }
  const cookie = cookies.get("session") ?? "";
  const bookings = await api.getMyBookings(cookie);
  return { bookings };
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
  __proto__: null,
  load: load
});

const index = 11;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-D8vvhyiI.js')).default;
const server_id = "src/routes/coach/+page.server.ts";
const imports = ["_app/immutable/nodes/11.BU1p06Pu.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/QLOidMQu.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/EdTUn7Do.js","_app/immutable/chunks/CmcWwFvf.js"];
const stylesheets = ["_app/immutable/assets/11.Cg1YDfwQ.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=11-DZP45obP.js.map
