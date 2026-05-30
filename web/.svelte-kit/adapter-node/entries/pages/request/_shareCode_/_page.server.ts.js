import { fail } from "@sveltejs/kit";
import { a as api } from "../../../../chunks/api.js";
const load = async ({ params }) => {
  try {
    const request = await api.getFriendGroupRequest(params.shareCode);
    return { request, error: null };
  } catch {
    return { request: null, error: "Request not found." };
  }
};
const actions = {
  signup: async ({ params, request }) => {
    const formData = await request.formData();
    const parentName = formData.get("parentName")?.trim();
    const parentEmail = formData.get("parentEmail")?.trim();
    const childName = formData.get("childName")?.trim();
    const childAgeRaw = formData.get("childAge");
    const notes = formData.get("notes")?.trim() || void 0;
    const childAge = childAgeRaw ? parseInt(childAgeRaw, 10) : void 0;
    if (!parentName || !parentEmail || !childName) {
      return fail(400, { error: "Name, email, and child name are required." });
    }
    try {
      await api.joinFriendGroup(params.shareCode, { parentName, parentEmail, childName, childAge, notes });
      return { joined: true };
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : "Failed to join. Please try again." });
    }
  }
};
export {
  actions,
  load
};
