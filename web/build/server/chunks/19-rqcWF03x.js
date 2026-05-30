import { fail, redirect } from '@sveltejs/kit';
import { p as private_env } from './shared-server-C3WdcJCQ.js';
import './api-CYgxWxVs.js';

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

var _page_server_ts = /*#__PURE__*/Object.freeze({
  __proto__: null,
  actions: actions,
  load: load
});

const index = 19;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-BypQ6qIi.js')).default;
const server_id = "src/routes/login/+page.server.ts";
const imports = ["_app/immutable/nodes/19.DUkeHxiU.js","_app/immutable/chunks/CWj6FrbW.js","_app/immutable/chunks/B0PGIdZb.js","_app/immutable/chunks/DIeogL5L.js","_app/immutable/chunks/puH-9wNj.js","_app/immutable/chunks/D5MVnUeL.js","_app/immutable/chunks/C2tENdcY.js","_app/immutable/chunks/C4mD2gyu.js","_app/immutable/chunks/C2YB2a24.js","_app/immutable/chunks/CUQlQidG.js","_app/immutable/chunks/BzGTlGrQ.js","_app/immutable/chunks/CCu2wISS.js"];
const stylesheets = ["_app/immutable/assets/19.BZWCcjHV.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=19-rqcWF03x.js.map
