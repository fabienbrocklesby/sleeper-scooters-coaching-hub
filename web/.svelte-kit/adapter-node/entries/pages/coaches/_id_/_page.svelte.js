import { x as ensure_array_like, k as attr_class, y as escape_html, J as head, j as attr, a8 as stringify, u as derived } from "../../../../chunks/renderer.js";
import "@sveltejs/kit/internal";
import "../../../../chunks/exports.js";
import "../../../../chunks/utils.js";
import "@sveltejs/kit/internal/server";
import "../../../../chunks/root.js";
import "../../../../chunks/state.svelte.js";
import "../../../../chunks/api.js";
function TimeSlotPicker($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { slotDays } = $$props;
    let activeDay = null;
    function formatDate(dateStr) {
      const d = /* @__PURE__ */ new Date(dateStr + "T12:00:00");
      return d.toLocaleDateString("en-NZ", { weekday: "short", day: "numeric", month: "short" });
    }
    $$renderer2.push(`<div class="picker svelte-1fgc7fd"><div class="day-tabs svelte-1fgc7fd"><!--[-->`);
    const each_array = ensure_array_like(slotDays);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let day = each_array[$$index];
      $$renderer2.push(`<button${attr_class("day-tab svelte-1fgc7fd", void 0, { "active": activeDay?.date === day.date })}>${escape_html(formatDate(day.date))} <span class="slot-count svelte-1fgc7fd">${escape_html(day.slots.length)}</span></button>`);
    }
    $$renderer2.push(`<!--]--></div> `);
    if (slotDays.length === 0) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<p class="no-slots svelte-1fgc7fd">No available slots in the next 2 weeks. Check back soon.</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<p class="pick-day svelte-1fgc7fd">Select a day above to see available times.</p>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data } = $$props;
    let coach = derived(() => data.coach), slotDays = derived(() => data.slotDays);
    let activeTab = "private";
    const rateDisplay = derived(() => `$${(coach().privateRateNzd / 100).toFixed(0)}/hr`);
    head("y5kd0t", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>${escape_html(coach().name)} — Sleeper Coaching</title>`);
      });
    });
    $$renderer2.push(`<div class="coach-page svelte-y5kd0t"><div class="back-nav svelte-y5kd0t"><a href="/" class="back-link svelte-y5kd0t">← All coaches</a></div> <div class="coach-hero svelte-y5kd0t"><div class="coach-photo-wrap svelte-y5kd0t">`);
    if (coach().photoUrl) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<img${attr("src", coach().photoUrl)}${attr("alt", coach().name)} class="coach-photo svelte-y5kd0t"/>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<div class="coach-photo-placeholder svelte-y5kd0t">${escape_html(coach().name[0])}</div>`);
    }
    $$renderer2.push(`<!--]--></div> <div class="coach-hero-info svelte-y5kd0t"><h1 class="svelte-y5kd0t">${escape_html(coach().name)}</h1> <div class="coach-meta svelte-y5kd0t"><span>${escape_html(coach().city)}</span> `);
    if (coach().instagram) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<a${attr("href", `https://instagram.com/${stringify(coach().instagram)}`)} target="_blank" rel="noopener noreferrer" class="ig-link svelte-y5kd0t">@${escape_html(coach().instagram)}</a>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (coach().specialties.length > 0) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="specialties svelte-y5kd0t"><!--[-->`);
      const each_array = ensure_array_like(coach().specialties);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let spec = each_array[$$index];
        $$renderer2.push(`<span class="pill">${escape_html(spec)}</span>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (coach().bio) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<p class="bio svelte-y5kd0t">${escape_html(coach().bio)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="rate-badge svelte-y5kd0t">${escape_html(rateDisplay())} · Private lessons</div> `);
    if (coach().skateparks && coach().skateparks.length > 0) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="parks-list svelte-y5kd0t"><!--[-->`);
      const each_array_1 = ensure_array_like(coach().skateparks);
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let park = each_array_1[$$index_1];
        $$renderer2.push(`<span class="park-pill svelte-y5kd0t">${escape_html(park.name)}</span>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div></div> <div class="booking-area"><div class="tabs svelte-y5kd0t"><button${attr_class("tab svelte-y5kd0t", void 0, { "active": activeTab === "private" })}>Private lesson</button> <button${attr_class("tab svelte-y5kd0t", void 0, { "active": activeTab === "group" })}>Group sessions `);
    if (coach().groupLessons?.length > 0) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span class="tab-badge svelte-y5kd0t">${escape_html(coach().groupLessons.length)}</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></button> <button${attr_class("tab svelte-y5kd0t", void 0, { "active": activeTab === "friend_group" })}>Friend Group</button></div> <div class="booking-content">`);
    {
      $$renderer2.push("<!--[0-->");
      {
        $$renderer2.push("<!--[-1-->");
        TimeSlotPicker($$renderer2, {
          slotDays: slotDays()
        });
      }
      $$renderer2.push(`<!--]-->`);
    }
    $$renderer2.push(`<!--]--></div></div></div>`);
  });
}
export {
  _page as default
};
