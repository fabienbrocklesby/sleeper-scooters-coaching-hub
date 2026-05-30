import { J as head, y as escape_html, x as ensure_array_like, k as attr_class, j as attr, u as derived } from "../../../../chunks/renderer.js";
import "@sveltejs/kit/internal";
import "../../../../chunks/exports.js";
import "../../../../chunks/utils.js";
import "@sveltejs/kit/internal/server";
import "../../../../chunks/root.js";
import "../../../../chunks/state.svelte.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data, form } = $$props;
    const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let slots = data.availability.map((s) => ({
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime: s.endTime
    }));
    let exclusionSet = new Set(data.exclusions.map((e) => `${e.dayOfWeek}:${e.skateparkId}`));
    let activeDay = 1;
    let newStart = "09:00";
    let newEnd = "17:00";
    let daySlots = derived(() => slots.filter((s) => s.dayOfWeek === activeDay));
    let parks = derived(() => data.parks);
    function hasSlotsOnDay(day) {
      return slots.some((s) => s.dayOfWeek === day);
    }
    let exclusionsArray = derived(() => [...exclusionSet].map((key) => {
      const [day, parkId] = key.split(":");
      return { dayOfWeek: parseInt(day, 10), skateparkId: parkId };
    }));
    head("9c58id", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Availability — Sleeper Coaching</title>`);
      });
    });
    $$renderer2.push(`<div class="page-header"><h1>Availability</h1> <p>Set your weekly availability windows. These determine when parents can book private sessions.</p></div> `);
    if (form?.error) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="alert alert-error" style="margin-bottom: 24px;">${escape_html(form.error)}</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (form?.success) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="alert alert-success" style="margin-bottom: 24px;">Availability saved successfully.</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="avail-editor svelte-9c58id"><div class="day-tabs svelte-9c58id"><!--[-->`);
    const each_array = ensure_array_like(DAYS);
    for (let i = 0, $$length = each_array.length; i < $$length; i++) {
      let day = each_array[i];
      $$renderer2.push(`<button${attr_class("day-tab svelte-9c58id", void 0, { "active": activeDay === i, "has-slots": hasSlotsOnDay(i) })} type="button">${escape_html(day)} `);
      if (hasSlotsOnDay(i)) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<span class="dot svelte-9c58id"></span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></button>`);
    }
    $$renderer2.push(`<!--]--></div> <div class="day-panel svelte-9c58id"><h3 class="day-heading svelte-9c58id">${escape_html(DAYS[activeDay])}</h3> `);
    if (daySlots().length === 0) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<p class="empty-day svelte-9c58id">No windows set for ${escape_html(DAYS[activeDay])}. Add one below.</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<div class="slot-list svelte-9c58id"><!--[-->`);
      const each_array_1 = ensure_array_like(daySlots());
      for (let i = 0, $$length = each_array_1.length; i < $$length; i++) {
        let slot = each_array_1[i];
        $$renderer2.push(`<div class="slot-row svelte-9c58id"><span class="slot-time svelte-9c58id">${escape_html(slot.startTime)} – ${escape_html(slot.endTime)}</span> <button class="btn btn-ghost remove-btn svelte-9c58id" type="button">Remove</button></div>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--> <div class="add-window svelte-9c58id"><h4 class="svelte-9c58id">Add window</h4> <div class="time-inputs svelte-9c58id"><div class="field svelte-9c58id"><label class="label" for="new-start">Start time</label> <input id="new-start" type="time"${attr("value", newStart)}/></div> <div class="field svelte-9c58id"><label class="label" for="new-end">End time</label> <input id="new-end" type="time"${attr("value", newEnd)}/></div> <button class="btn btn-ghost svelte-9c58id" type="button"${attr("disabled", newStart >= newEnd, true)}>Add</button></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (parks().length > 1) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="parks-section svelte-9c58id"><h4 class="svelte-9c58id">Parks on ${escape_html(DAYS[activeDay])}</h4> <p class="parks-hint svelte-9c58id">By default you're available at all your parks. Uncheck any you won't be at.</p> <div class="park-checks svelte-9c58id"><!--[-->`);
      const each_array_2 = ensure_array_like(parks());
      for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
        let park = each_array_2[$$index_2];
        const excluded = exclusionSet.has(`${activeDay}:${park.id}`);
        $$renderer2.push(`<label class="park-check-row svelte-9c58id"><input type="checkbox"${attr("checked", !excluded, true)} style="width: auto;"/> <span${attr_class("svelte-9c58id", void 0, { "muted": excluded })}>${escape_html(park.name)}</span></label>`);
      }
      $$renderer2.push(`<!--]--></div></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> <form method="POST" class="save-form svelte-9c58id"><input type="hidden" name="slots"${attr("value", JSON.stringify(slots))}/> <input type="hidden" name="exclusions"${attr("value", JSON.stringify(exclusionsArray()))}/> <button class="btn btn-primary" type="submit">Save availability</button></form></div>`);
  });
}
export {
  _page as default
};
