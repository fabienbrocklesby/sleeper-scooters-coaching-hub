import { W as head, I as escape_html, F as ensure_array_like, o as attr_class, ao as stringify, y as derived } from './renderer-BqnEwNkF.js';

function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data } = $$props;
    let filter = "all";
    let filtered = derived(
      () => data.bookings
    );
    function formatDate(booking) {
      const dateStr = booking.lessonDate ?? null;
      const timeStr = booking.startTime ?? null;
      if (!dateStr) return "—";
      const d = new Date(dateStr);
      const formatted = d.toLocaleDateString("en-NZ", { day: "numeric", month: "short", year: "numeric" });
      return timeStr ? `${formatted}, ${timeStr.slice(0, 5)}` : formatted;
    }
    head("10rzx", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>My Bookings — Sleeper Coaching</title>`);
      });
    });
    $$renderer2.push(`<div class="page-header"><h1>My Bookings</h1> <p>Upcoming and recent bookings for your sessions.</p></div> <div class="toolbar svelte-10rzx"><div class="field" style="margin-bottom:0; max-width: 200px;">`);
    $$renderer2.select({ value: filter }, ($$renderer3) => {
      $$renderer3.option({ value: "all" }, ($$renderer4) => {
        $$renderer4.push(`All statuses`);
      });
      $$renderer3.option({ value: "pending_payment" }, ($$renderer4) => {
        $$renderer4.push(`Pending payment`);
      });
      $$renderer3.option({ value: "confirmed" }, ($$renderer4) => {
        $$renderer4.push(`Confirmed`);
      });
      $$renderer3.option({ value: "cancelled" }, ($$renderer4) => {
        $$renderer4.push(`Cancelled`);
      });
    });
    $$renderer2.push(`</div> <span class="count svelte-10rzx">${escape_html(filtered().length)} booking${escape_html(filtered().length !== 1 ? "s" : "")}</span></div> <div class="table-wrap"><table><thead><tr><th>Date / Time</th><th>Type</th><th>Parent</th><th>Child</th><th>Status</th><th>Order #</th><th>Notes</th></tr></thead><tbody>`);
    const each_array = ensure_array_like(filtered());
    if (each_array.length !== 0) {
      $$renderer2.push("<!--[-->");
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let booking = each_array[$$index];
        $$renderer2.push(`<tr><td style="white-space: nowrap;">${escape_html(formatDate(booking))}</td><td><span class="pill">${escape_html(booking.bookingType)}</span></td><td><div>${escape_html(booking.parentName)}</div> <div style="color: var(--color-text-muted); font-size: var(--text-xs)">${escape_html(booking.parentEmail)}</div></td><td>${escape_html(booking.childName)} `);
        if (booking.childAge !== null) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<span style="color: var(--color-text-muted)">(${escape_html(booking.childAge)})</span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></td><td><span${attr_class(`status-${stringify(booking.status)}`, "svelte-10rzx")}>${escape_html(booking.status.replace("_", " "))}</span></td><td>${escape_html(booking.shopifyOrderNumber ?? "—")}</td><td style="color: var(--color-text-muted); max-width: 200px; font-size: var(--text-xs);">${escape_html(booking.notes ?? "—")}</td></tr>`);
      }
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<tr><td colspan="7" style="text-align:center; color: var(--color-text-muted);">No bookings found.</td></tr>`);
    }
    $$renderer2.push(`<!--]--></tbody></table></div>`);
  });
}

export { _page as default };
//# sourceMappingURL=_page.svelte-D8vvhyiI.js.map
