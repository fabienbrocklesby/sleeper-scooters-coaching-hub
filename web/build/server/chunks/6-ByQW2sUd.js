import { redirect, fail } from '@sveltejs/kit';
import { a as api } from './api-CYgxWxVs.js';
import './shared-server-C3WdcJCQ.js';

const load = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== "admin") {
    redirect(302, "/login");
  }
  const cookie = cookies.get("session") ?? "";
  const coaches = await api.adminGetCoaches(cookie);
  return { coaches };
};
const actions = {
  create: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== "admin") {
      redirect(302, "/login");
    }
    const cookie = cookies.get("session") ?? "";
    const data = await request.formData();
    const name = data.get("name")?.trim();
    const email = data.get("email")?.trim();
    const password = data.get("password")?.trim();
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
    if (!name || !email || !password || !city) {
      return fail(400, { error: "Name, email, password and city are required." });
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
      await api.adminCreateCoach(
        { name, email, password, city, privateRateNzd, groupRateNzd, bio, photoUrl, instagram, specialties, isActive, address, latitude, longitude },
        cookie
      );
      return { success: "Coach created successfully." };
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

const index = 6;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-MX_SEe_M.js')).default;
const server_id = "src/routes/admin/coaches/+page.server.ts";
const imports = ["_app/immutable/nodes/6.jW7IOJs7.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/QLOidMQu.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/C2YB2a24.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/chunks/DWiLQyNl.js"];
const stylesheets = ["_app/immutable/assets/6.DWxwjaP4.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=6-ByQW2sUd.js.map
