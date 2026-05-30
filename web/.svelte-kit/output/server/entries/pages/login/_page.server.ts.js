import { fail, redirect } from "@sveltejs/kit";
import { p as private_env } from "../../../chunks/shared-server.js";
import "../../../chunks/api.js";
const load = async ({ locals }) => {
  if (locals.user) {
    redirect(302, locals.user.role === "admin" ? "/admin" : "/coach");
  }
  return {};
};
const actions = {
  default: async ({ request, cookies }) => {
    const data = await request.formData();
    const email = data.get("email");
    const password = data.get("password");
    if (!email || !password) {
      return fail(400, { error: "Email and password required" });
    }
    let role;
    try {
      const res = await fetch(`${private_env.INTERNAL_API_URL ?? ""}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) {
        return fail(401, { error: "Invalid email or password" });
      }
      const setCookieHeader = res.headers.get("set-cookie");
      if (setCookieHeader) {
        const match = setCookieHeader.match(/session=([^;]+)/);
        if (match) {
          cookies.set("session", match[1], {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24 * 15,
            secure: process.env.NODE_ENV === "production"
          });
        }
      }
      const body = await res.json();
      role = body.role;
    } catch {
      return fail(500, { error: "Login failed. Please try again." });
    }
    redirect(302, role === "admin" ? "/admin" : "/coach");
  }
};
export {
  actions,
  load
};
