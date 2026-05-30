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
    function formatDateTime(startsAt) {
      const d = new Date(startsAt);
      return d.toLocaleDateString("en-NZ", { weekday: "short", day: "numeric", month: "short" }) + ", " + d.toLocaleTimeString("en-NZ", { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase();
    }
    function formatPrice(priceNzd) {
      return "$" + (priceNzd / 100).toFixed(2);
    }
    head("1w8sa73", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Group Lessons — Sleeper Coaching</title>`);
      });
    });
    $$renderer2.push(`<div class="page-header"><div class="header-row svelte-1w8sa73"><div><h1>Group Lessons</h1> <p>Your scheduled group sessions.</p></div> <a href="/coach/lessons/new" class="btn btn-primary">New lesson</a></div></div> `);
    if (form?.error) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="alert alert-error" style="margin-bottom: 24px;">${escape_html(form.error)}</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (form?.success) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="alert alert-success" style="margin-bottom: 24px;">Lesson cancelled.</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="table-wrap"><table><thead><tr><th>Title</th><th>Location</th><th>Date / Time</th><th>Spots</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>`);
    const each_array = ensure_array_like(data.lessons);
    if (each_array.length !== 0) {
      $$renderer2.push("<!--[-->");
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let lesson = each_array[$$index];
        $$renderer2.push(`<tr><td><div style="font-weight: 600;">${escape_html(lesson.title)}</div> `);
        if (lesson.description) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<div style="font-size: var(--text-xs); color: var(--color-text-muted); max-width: 200px;">${escape_html(lesson.description)}</div>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></td><td><div>${escape_html(lesson.locationName)}</div> <div style="font-size: var(--text-xs); color: var(--color-text-muted);">${escape_html(lesson.city)}</div></td><td style="white-space: nowrap;">${escape_html(formatDateTime(lesson.startsAt))}</td><td>${escape_html(lesson.confirmedCount ?? 0)} / ${escape_html(lesson.maxParticipants)}</td><td>${escape_html(formatPrice(lesson.priceNzd))}</td><td><span${attr_class(`status-${stringify(lesson.status)}`, "svelte-1w8sa73")}>${escape_html(lesson.status)}</span></td><td>`);
        if (lesson.status !== "cancelled") {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<form method="POST" action="?/cancel"><input type="hidden" name="id"${attr("value", lesson.id)}/> <button class="btn btn-ghost cancel-btn svelte-1w8sa73" type="submit">Cancel</button></form>`);
        } else {
          $$renderer2.push("<!--[-1-->");
          $$renderer2.push(`<span style="color: var(--color-text-dim); font-size: var(--text-xs);">Cancelled</span>`);
        }
        $$renderer2.push(`<!--]--></td></tr>`);
      }
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<tr><td colspan="7" style="text-align:center; color: var(--color-text-muted);">No group lessons yet. <a href="/coach/lessons/new" style="color: var(--color-accent);">Create one</a>.</td></tr>`);
    }
    $$renderer2.push(`<!--]--></tbody></table></div>`);
  });
}
export {
  _page as default
};
