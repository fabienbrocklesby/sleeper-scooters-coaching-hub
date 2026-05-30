import { redirect, fail } from "@sveltejs/kit";
import { a as api } from "../../../../chunks/api.js";
const load = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== "coach") redirect(302, "/login");
  const cookie = cookies.get("session") ?? "";
  const requests = await api.getMyFriendGroupRequests(cookie);
  return { requests };
};
const actions = {
  approve: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== "coach") redirect(302, "/login");
    const cookie = cookies.get("session") ?? "";
    const formData = await request.formData();
    const id = formData.get("id");
    try {
      await api.approveFriendGroupRequest(id, cookie);
      return { success: "approved" };
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : "Failed to approve." });
    }
  },
  reject: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== "coach") redirect(302, "/login");
    const cookie = cookies.get("session") ?? "";
    const formData = await request.formData();
    const id = formData.get("id");
    try {
      await api.rejectFriendGroupRequest(id, cookie);
      return { success: "rejected" };
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : "Failed to reject." });
    }
  }
};
export {
  actions,
  load
};
