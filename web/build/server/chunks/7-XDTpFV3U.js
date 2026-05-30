import { redirect, fail, error } from '@sveltejs/kit';
import { a as api } from './api-CYgxWxVs.js';
import './shared-server-C3WdcJCQ.js';

const load = async ({ locals, cookies, params }) => {
  if (!locals.user || locals.user.role !== "admin") {
    redirect(302, "/login");
  }
  const cookie = cookies.get("session") ?? "";
  const coaches = await api.adminGetCoaches(cookie);
  const coach = coaches.find((c) => c.id === params.id);
  if (!coach) {
    error(404, "Coach not found");
  }
  return { coach };
};
const actions = {
  update: async ({ request, cookies, locals, params }) => {
    if (!locals.user || locals.user.role !== "admin") {
      redirect(302, "/login");
    }
    const cookie = cookies.get("session") ?? "";
    const data = await request.formData();
    const name = data.get("name")?.trim();
    const city = data.get("city")?.trim();
    const privateRateDollars = parseFloat(data.get("privateRateNzd") ?? "0");
    const groupRateDollars = parseFloat(data.get("groupRateNzd") ?? "0");
    const bio = data.get("bio")?.trim() || null;
    const photoUrl = data.get("photoUrl")?.trim() || null;
    const instagram = data.get("instagram")?.trim() || null;
    const specialtiesRaw = data.get("specialties")?.trim() ?? "";
    const isActive = data.get("isActive") === "on";
    const address = data.get("address")?.trim() || null;
    const latRaw = data.get("latitude")?.trim();
    const lngRaw = data.get("longitude")?.trim();
    const latitude = latRaw ? parseFloat(latRaw) : null;
    const longitude = lngRaw ? parseFloat(lngRaw) : null;
    if (!name || !city) {
      return fail(400, { error: "Name and city are required." });
    }
    if (isNaN(privateRateDollars) || privateRateDollars < 0) {
      return fail(400, { error: "Private rate must be a valid number." });
    }
    if (isNaN(groupRateDollars) || groupRateDollars < 0) {
      return fail(400, { error: "Group rate must be a valid number." });
    }
    const specialties = specialtiesRaw ? specialtiesRaw.split(",").map((s) => s.trim()).filter(Boolean) : [];
    const privateRateNzd = Math.round(privateRateDollars * 100);
    const groupRateNzd = Math.round(groupRateDollars * 100);
    try {
      await api.adminUpdateCoach(
        params.id,
        { name, city, privateRateNzd, groupRateNzd, bio, photoUrl, instagram, specialties, isActive, address, latitude, longitude },
        cookie
      );
      return { success: "Coach updated successfully." };
    } catch (e) {
      return fail(400, { error: String(e) });
    }
  }
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
  __proto__: null,
  actions: actions,
  load: load
});

const index = 7;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DDNGBj_n.js')).default;
const server_id = "src/routes/admin/coaches/[id]/+page.server.ts";
const imports = ["_app/immutable/nodes/7.k7sQJBn2.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/QLOidMQu.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/C2YB2a24.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/chunks/DWiLQyNl.js"];
const stylesheets = ["_app/immutable/assets/7.Boc7zBhG.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=7-XDTpFV3U.js.map
