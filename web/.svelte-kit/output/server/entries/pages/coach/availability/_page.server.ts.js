import { redirect, fail } from "@sveltejs/kit";
import { a as api } from "../../../../chunks/api.js";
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
export {
  actions,
  load
};
