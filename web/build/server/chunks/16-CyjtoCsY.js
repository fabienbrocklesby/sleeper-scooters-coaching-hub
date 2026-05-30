import { redirect, fail } from '@sveltejs/kit';
import { a as api } from './api-CYgxWxVs.js';
import './shared-server-C3WdcJCQ.js';

const load = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== "coach") {
    redirect(302, "/login");
  }
  const cookie = cookies.get("session") ?? "";
  const profile = await api.getMyProfile(cookie);
  return { profile };
};
const actions = {
  default: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== "coach") {
      redirect(302, "/login");
    }
    const cookie = cookies.get("session") ?? "";
    const formData = await request.formData();
    const bio = formData.get("bio")?.trim() || null;
    const photoUrl = formData.get("photoUrl")?.trim() || null;
    const instagram = formData.get("instagram")?.trim() || null;
    const specialtiesRaw = formData.get("specialties")?.trim();
    const groupMaxParticipantsRaw = parseInt(formData.get("groupMaxParticipants"), 10);
    const groupMaxParticipants = isNaN(groupMaxParticipantsRaw) ? 8 : Math.min(Math.max(1, groupMaxParticipantsRaw), 8);
    const bookingWindowMinDaysRaw = parseInt(formData.get("bookingWindowMinDays"), 10);
    const bookingWindowMaxDaysRaw = parseInt(formData.get("bookingWindowMaxDays"), 10);
    const bookingWindowMinDays = isNaN(bookingWindowMinDaysRaw) ? void 0 : Math.min(Math.max(1, bookingWindowMinDaysRaw), 365);
    const bookingWindowMaxDays = isNaN(bookingWindowMaxDaysRaw) ? void 0 : Math.min(Math.max(1, bookingWindowMaxDaysRaw), 365);
    const friendGroupMinParticipantsRaw = formData.get("friendGroupMinParticipants");
    const friendGroupMinParticipants = parseInt(friendGroupMinParticipantsRaw, 10);
    const specialties = specialtiesRaw ? specialtiesRaw.split(",").map((s) => s.trim()).filter(Boolean) : [];
    try {
      await api.updateMyProfile(
        { bio, photoUrl, instagram, specialties, groupMaxParticipants, bookingWindowMinDays, bookingWindowMaxDays, ...isNaN(friendGroupMinParticipants) ? {} : { friendGroupMinParticipants } },
        cookie
      );
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : "Failed to update profile." });
    }
    return { success: true };
  }
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
  __proto__: null,
  actions: actions,
  load: load
});

const index = 16;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DXMW9hfW.js')).default;
const server_id = "src/routes/coach/profile/+page.server.ts";
const imports = ["_app/immutable/nodes/16.BPfc1YXt.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/C2YB2a24.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/chunks/DWiLQyNl.js"];
const stylesheets = ["_app/immutable/assets/16.KNN11KPL.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=16-CyjtoCsY.js.map
