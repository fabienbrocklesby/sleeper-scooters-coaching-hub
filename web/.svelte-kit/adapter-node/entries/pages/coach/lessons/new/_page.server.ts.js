import { redirect, fail } from "@sveltejs/kit";
import { a as api } from "../../../../../chunks/api.js";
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
export {
  actions,
  load
};
