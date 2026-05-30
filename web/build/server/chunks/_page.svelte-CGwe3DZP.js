import { W as head, F as ensure_array_like, I as escape_html, o as attr_class, ao as stringify } from './renderer-BqnEwNkF.js';

function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data } = $$props;
    function formatDateTime(startsAt) {
      const d = new Date(startsAt);
      return d.toLocaleDateString("en-NZ", { weekday: "short", day: "numeric", month: "short" }) + ", " + d.toLocaleTimeString("en-NZ", { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase();
    }
    function formatPrice(priceNzd) {
      return "$" + (priceNzd / 100).toFixed(2);
    }
    head("1xsewy", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Group Lessons — Sleeper Coaching Admin</title>`);
      });
    });
    $$renderer2.push(`<div class="page-header"><h1>Group Lessons</h1> <p>All scheduled group sessions across coaches.</p></div> <div class="table-wrap"><table><thead><tr><th>Title</th><th>Coach</th><th>City</th><th>Date / Time</th><th>Spots</th><th>Price</th><th>Status</th></tr></thead><tbody>`);
    const each_array = ensure_array_like(data.lessons);
    if (each_array.length !== 0) {
      $$renderer2.push("<!--[-->");
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let lesson = each_array[$$index];
        $$renderer2.push(`<tr><td><div style="font-weight: 600;">${escape_html(lesson.title)}</div> `);
        if (lesson.locationName) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<div style="font-size: var(--text-xs); color: var(--color-text-muted);">${escape_html(lesson.locationName)}</div>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></td><td>${escape_html(lesson.coachName ?? "—")}</td><td>${escape_html(lesson.city)}</td><td style="white-space: nowrap;">${escape_html(formatDateTime(lesson.startsAt))}</td><td>${escape_html(lesson.confirmedCount ?? 0)} / ${escape_html(lesson.maxParticipants)}</td><td>${escape_html(formatPrice(lesson.priceNzd))}</td><td><span${attr_class(`status-${stringify(lesson.status)}`)}>${escape_html(lesson.status)}</span></td></tr>`);
      }
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<tr><td colspan="7" style="text-align:center; color: var(--color-text-muted);">No group lessons found.</td></tr>`);
    }
    $$renderer2.push(`<!--]--></tbody></table></div>`);
  });
}

export { _page as default };
//# sourceMappingURL=_page.svelte-CGwe3DZP.js.map
