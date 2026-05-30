import { J as head, y as escape_html, j as attr, x as ensure_array_like } from "../../../../../chunks/renderer.js";
import "@sveltejs/kit/internal";
import "../../../../../chunks/exports.js";
import "../../../../../chunks/utils.js";
import "@sveltejs/kit/internal/server";
import "../../../../../chunks/root.js";
import "../../../../../chunks/state.svelte.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data, form } = $$props;
    head("ryn882", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>New Group Lesson — Sleeper Coaching</title>`);
      });
    });
    $$renderer2.push(`<div class="page-header"><h1>New Group Lesson</h1> <p>Create a group session for participants to book into.</p></div> `);
    if (form?.error) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="alert alert-error" style="margin-bottom: 24px;">${escape_html(form.error)}</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="form-panel"><form method="POST"><input type="hidden" name="city"${attr("value", data.city)}/> <div class="field"><label class="label" for="title">Title <span style="color: var(--color-danger)">*</span></label> <input id="title" name="title" type="text" placeholder="e.g. Beginner Scooter Skills" required=""${attr("value", form?.title ?? "")}/></div> <div class="field"><label class="label" for="description">Description</label> <textarea id="description" name="description" rows="3" placeholder="What will participants learn or do?" class="svelte-ryn882">`);
    const $$body = escape_html(form?.description ?? "");
    if ($$body) {
      $$renderer2.push(`${$$body}`);
    }
    $$renderer2.push(`</textarea></div> <div class="field"><label class="label" for="locationName">Location <span style="color: var(--color-danger)">*</span></label> `);
    if (data.parks.length > 0) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<select id="locationName" name="locationName" required="">`);
      $$renderer2.option({ value: "", disabled: true, selected: !form?.locationName }, ($$renderer3) => {
        $$renderer3.push(`Choose a park...`);
      });
      $$renderer2.push(`<!--[-->`);
      const each_array = ensure_array_like(data.parks);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let park = each_array[$$index];
        $$renderer2.option({ value: park.name, selected: form?.locationName === park.name }, ($$renderer3) => {
          $$renderer3.push(`${escape_html(park.name)}`);
        });
      }
      $$renderer2.push(`<!--]--></select>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<p class="no-parks-hint svelte-ryn882">You haven't added any parks yet. <a href="/coach/parks" class="svelte-ryn882">Add parks in My Parks</a> first.</p> <input type="hidden" name="locationName" value=""/>`);
    }
    $$renderer2.push(`<!--]--></div> <div class="field"><label class="label" for="startsAt">Start date &amp; time <span style="color: var(--color-danger)">*</span></label> <input id="startsAt" name="startsAt" type="datetime-local" required=""${attr("value", form?.startsAt ?? "")}/></div> <div class="field-row svelte-ryn882"><div class="field"><label class="label" for="durationMinutes">Duration (minutes)</label> <input id="durationMinutes" name="durationMinutes" type="number" min="1"${attr("value", form?.durationMinutes ?? 60)}/></div> <div class="field"><label class="label" for="maxParticipants">Max participants</label> <input id="maxParticipants" name="maxParticipants" type="number" min="1"${attr("value", form?.maxParticipants ?? 10)}/></div></div> <div class="form-actions svelte-ryn882"><a href="/coach/lessons" class="btn btn-ghost">Cancel</a> <button class="btn btn-primary" type="submit"${attr("disabled", data.parks.length === 0, true)}>${escape_html("Create lesson")}</button></div></form></div>`);
  });
}
export {
  _page as default
};
