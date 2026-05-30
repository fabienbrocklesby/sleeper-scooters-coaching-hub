import { redirect } from "@sveltejs/kit";
const load = async ({ locals }) => {
  if (!locals.user || locals.user.role !== "admin") {
    redirect(302, "/login");
  }
  return {};
};
export {
  load
};
