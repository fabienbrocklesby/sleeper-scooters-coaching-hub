import { redirect, fail } from "@sveltejs/kit";
import { a as api } from "../../../../chunks/api.js";
const load = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== "coach") {
    redirect(302, "/login");
  }
  const cookie = cookies.get("session") ?? "";
  const lessons = await api.getMyLessons(cookie);
  return { lessons };
};
const actions = {
  cancel: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== "coach") {
      redirect(302, "/login");
    }
    const cookie = cookies.get("session") ?? "";
    const formData = await request.formData();
    const id = formData.get("id");
    if (!id) {
      return fail(400, { error: "Missing lesson ID." });
    }
    try {
      await api.cancelLesson(id, cookie);
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : "Failed to cancel lesson." });
    }
    return { success: true };
  }
};
export {
  actions,
  load
};
