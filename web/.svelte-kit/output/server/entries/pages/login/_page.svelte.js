import { J as head, y as escape_html, j as attr } from "../../../chunks/renderer.js";
import "@sveltejs/kit/internal";
import "../../../chunks/exports.js";
import "../../../chunks/utils.js";
import "@sveltejs/kit/internal/server";
import "../../../chunks/root.js";
import "../../../chunks/state.svelte.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { form } = $$props;
    let submitting = false;
    head("1x05zx6", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Login — Sleeper Coaching</title>`);
      });
    });
    $$renderer2.push(`<div class="login-page svelte-1x05zx6"><div class="login-card svelte-1x05zx6"><div class="login-header svelte-1x05zx6"><div class="logo svelte-1x05zx6">Sleeper <span class="svelte-1x05zx6">Coaching</span></div> <p class="svelte-1x05zx6">Admin &amp; coach access</p></div> `);
    if (form?.error) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="alert alert-error">${escape_html(form.error)}</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <form method="POST"><div class="field"><label class="label" for="email">Email</label> <input id="email" name="email" type="email" required="" autocomplete="email"/></div> <div class="field"><label class="label" for="password">Password</label> <input id="password" name="password" type="password" required="" autocomplete="current-password"/></div> <button type="submit" class="btn btn-primary submit-btn svelte-1x05zx6"${attr("disabled", submitting, true)}>${escape_html("Sign in")}</button></form></div></div>`);
  });
}
export {
  _page as default
};
