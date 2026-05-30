import { redirect } from "@sveltejs/kit";
import { a as api } from "../../../../chunks/api.js";
const load = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== "admin") {
    redirect(302, "/login");
  }
  const cookie = cookies.get("session") ?? "";
  const lessons = await api.adminGetLessons(cookie);
  return { lessons };
};
export {
  load
};
