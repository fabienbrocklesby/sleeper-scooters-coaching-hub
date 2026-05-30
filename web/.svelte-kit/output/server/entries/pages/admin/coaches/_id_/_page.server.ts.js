import { redirect, fail, error } from "@sveltejs/kit";
import { a as api } from "../../../../../chunks/api.js";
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
export {
  actions,
  load
};
