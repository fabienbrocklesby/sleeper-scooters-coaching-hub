import { J as head, y as escape_html, x as ensure_array_like, k as attr_class, a8 as stringify, j as attr } from "../../../../chunks/renderer.js";
import "@sveltejs/kit/internal";
import "../../../../chunks/exports.js";
import "../../../../chunks/utils.js";
import "@sveltejs/kit/internal/server";
import "../../../../chunks/root.js";
import "../../../../chunks/state.svelte.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data, form } = $$props;
    function formatDate(dateStr) {
      const d = /* @__PURE__ */ new Date(dateStr + "T12:00:00");
      return d.toLocaleDateString("en-NZ", { weekday: "short", day: "numeric", month: "short" });
    }
    head("1a3ycta", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Friend Group Requests — Sleeper Coaching</title>`);
      });
    });
    $$renderer2.push(`<div class="page-header"><h1>Friend Group Requests</h1> <p>Parents who want to organise a private group session. Approve to auto-create a group lesson.</p></div> `);
    if (form?.error) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="alert alert-error" style="margin-bottom: 16px;">${escape_html(form.error)}</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (form?.success) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="alert alert-success" style="margin-bottom: 16px;">${escape_html(form.success === "approved" ? "Request approved — group lesson created." : "Request rejected.")}</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="table-wrap"><table><thead><tr><th>Date</th><th>Time</th><th>Location</th><th>Signups</th><th>Status</th><th>Actions</th></tr></thead><tbody>`);
    const each_array = ensure_array_like(data.requests);
    if (each_array.length !== 0) {
      $$renderer2.push("<!--[-->");
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let req = each_array[$$index];
        $$renderer2.push(`<tr><td style="white-space: nowrap;">${escape_html(formatDate(req.preferredDate))}</td><td>${escape_html(req.preferredTime)}</td><td>${escape_html(req.skateparkName ?? req.city)}</td><td><span${attr_class("signup-pill svelte-1a3ycta", void 0, { "ready": req.signupCount >= req.minParticipants })}>${escape_html(req.signupCount)} / ${escape_html(req.minParticipants)} min</span></td><td><span${attr_class(`status-${stringify(req.status)}`, "svelte-1a3ycta")}>${escape_html(req.status)}</span></td><td class="actions-cell svelte-1a3ycta">`);
        if (req.status === "pending") {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<form method="POST" action="?/approve" style="display:inline;"><input type="hidden" name="id"${attr("value", req.id)}/> <button class="btn btn-primary action-btn svelte-1a3ycta" type="submit">Approve</button></form> <form method="POST" action="?/reject" style="display:inline; margin-left: 8px;"><input type="hidden" name="id"${attr("value", req.id)}/> <button class="btn btn-ghost action-btn svelte-1a3ycta" type="submit">Reject</button></form>`);
        } else if (req.status === "approved" && req.groupLessonId) {
          $$renderer2.push("<!--[1-->");
          $$renderer2.push(`<a href="/coach/lessons" class="btn btn-ghost action-btn svelte-1a3ycta">View lesson</a>`);
        } else {
          $$renderer2.push("<!--[-1-->");
          $$renderer2.push(`<span style="color: var(--color-text-dim); font-size: var(--text-xs);">—</span>`);
        }
        $$renderer2.push(`<!--]--></td></tr>`);
      }
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<tr><td colspan="6" style="text-align:center; color: var(--color-text-muted);">No requests yet.</td></tr>`);
    }
    $$renderer2.push(`<!--]--></tbody></table></div>`);
  });
}
export {
  _page as default
};
