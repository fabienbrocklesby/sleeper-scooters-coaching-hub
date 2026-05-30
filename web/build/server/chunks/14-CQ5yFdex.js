import { redirect, fail } from '@sveltejs/kit';
import { a as api } from './api-CYgxWxVs.js';
import './shared-server-C3WdcJCQ.js';

const load = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== "coach") {
    redirect(302, "/login");
  }
  const cookie = cookies.get("session") ?? "";
  const [profile, { parks }] = await Promise.all([
    api.getMyProfile(cookie),
    api.getCoachSkateparks(cookie)
  ]);
  return { parks, city: profile.city };
};
const actions = {
  default: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== "coach") {
      redirect(302, "/login");
    }
    const cookie = cookies.get("session") ?? "";
    const formData = await request.formData();
    const title = formData.get("title")?.trim();
    const description = formData.get("description")?.trim() || null;
    const locationName = formData.get("locationName")?.trim();
    const city = formData.get("city")?.trim();
    const startsAtRaw = formData.get("startsAt");
    const durationMinutes = parseInt(formData.get("durationMinutes"), 10);
    const maxParticipants = parseInt(formData.get("maxParticipants"), 10);
    const formValues = {
      title,
      description,
      locationName,
      city,
      startsAt: startsAtRaw,
      durationMinutes: isNaN(durationMinutes) ? void 0 : durationMinutes,
      maxParticipants: isNaN(maxParticipants) ? void 0 : maxParticipants
    };
    if (!title || !locationName || !city || !startsAtRaw) {
      return fail(400, { error: "Title, location, and start time are required.", ...formValues });
    }
    if (isNaN(durationMinutes) || durationMinutes < 1) {
      return fail(400, { error: "Duration must be a positive number.", ...formValues });
    }
    if (isNaN(maxParticipants) || maxParticipants < 1) {
      return fail(400, { error: "Max participants must be a positive number.", ...formValues });
    }
    const startsAt = new Date(startsAtRaw).toISOString();
    try {
      await api.createLesson(
        { title, description, locationName, city, startsAt, durationMinutes, maxParticipants },
        cookie
      );
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : "Failed to create lesson.", ...formValues });
    }
    redirect(302, "/coach/lessons");
  }
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
  __proto__: null,
  actions: actions,
  load: load
});

const index = 14;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-Dov3Sb6u.js')).default;
const server_id = "src/routes/coach/lessons/new/+page.server.ts";
const imports = ["_app/immutable/nodes/14.Bxt-ud9X.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/QLOidMQu.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/C2YB2a24.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/CCu2wISS.js","_app/immutable/chunks/DWiLQyNl.js"];
const stylesheets = ["_app/immutable/assets/14.bGj0D-71.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=14-CQ5yFdex.js.map
