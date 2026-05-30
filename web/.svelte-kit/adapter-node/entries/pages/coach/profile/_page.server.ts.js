import { redirect, fail } from "@sveltejs/kit";
import { a as api } from "../../../../chunks/api.js";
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
export {
  actions,
  load
};
