import { W as head, I as escape_html, F as ensure_array_like, n as attr, ao as stringify } from './renderer-BqnEwNkF.js';
import '@sveltejs/kit/internal';
import './root-CyzJir5u.js';
import '@sveltejs/kit/internal/server';
import './state.svelte-Ck3s9-Wg.js';

function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data, form } = $$props;
    head("wlolld", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Coaches — Sleeper Coaching Admin</title>`);
      });
    });
    $$renderer2.push(`<div class="page-header"><h1>Coaches</h1> <p>Manage coach accounts and profiles.</p></div> `);
    if (form?.error) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="alert alert-error">${escape_html(form.error)}</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (form?.success) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="alert alert-success">${escape_html(form.success)}</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="table-wrap" style="margin-bottom: 32px;"><table><thead><tr><th>Name</th><th>City</th><th>Private (NZD)</th><th>Group (NZD)</th><th>Status</th><th>Actions</th></tr></thead><tbody>`);
    const each_array = ensure_array_like(data.coaches);
    if (each_array.length !== 0) {
      $$renderer2.push("<!--[-->");
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let coach = each_array[$$index];
        $$renderer2.push(`<tr><td>${escape_html(coach.name)}</td><td>${escape_html(coach.city)}</td><td>$${escape_html((coach.privateRateNzd / 100).toFixed(2))}</td><td>$${escape_html((coach.groupRateNzd / 100).toFixed(2))}</td><td>`);
        if (coach.isActive) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<span style="color: var(--color-success)">Active</span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
          $$renderer2.push(`<span style="color: var(--color-text-muted)">Inactive</span>`);
        }
        $$renderer2.push(`<!--]--></td><td><a${attr("href", `/admin/coaches/${stringify(coach.id)}`)} class="btn btn-ghost" style="padding: 6px 14px; font-size: var(--text-xs);">Edit</a></td></tr>`);
      }
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<tr><td colspan="6" style="text-align:center; color: var(--color-text-muted);">No coaches yet.</td></tr>`);
    }
    $$renderer2.push(`<!--]--></tbody></table></div> <div style="margin-bottom: 24px;"><button class="btn btn-ghost">${escape_html("+ Add Coach")}</button></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]-->`);
  });
}

export { _page as default };
//# sourceMappingURL=_page.svelte-MX_SEe_M.js.map
