import { J as head, y as escape_html, j as attr, x as ensure_array_like, u as derived } from "../../../../../chunks/renderer.js";
import "@sveltejs/kit/internal";
import "../../../../../chunks/exports.js";
import "../../../../../chunks/utils.js";
import "@sveltejs/kit/internal/server";
import "../../../../../chunks/root.js";
import "../../../../../chunks/state.svelte.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data, form } = $$props;
    let coach = derived(() => data.coach);
    let addressQuery = data.coach.address ?? "";
    let suggestions = [];
    let pinLat = data.coach.latitude;
    let pinLng = data.coach.longitude;
    head("109ment", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Edit Coach — Sleeper Coaching Admin</title>`);
      });
    });
    $$renderer2.push(`<div class="page-header"><a href="/admin/coaches" style="font-size: var(--text-sm); color: var(--color-text-muted);">← Back to coaches</a> <h1 style="margin-top: 8px;">Edit Coach</h1> <p>${escape_html(coach().name)}</p></div> `);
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
    $$renderer2.push(`<!--]--> <div class="form-panel"><form method="POST" action="?/update"><div class="field"><label class="label" for="name">Name *</label> <input id="name" name="name" type="text"${attr("value", coach().name)} required=""/></div> <div class="field"><label class="label" for="city">City *</label> <input id="city" name="city" type="text"${attr("value", coach().city)} required=""/></div> <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;"><div class="field"><label class="label" for="privateRateNzd">Private rate (NZD) *</label> <input id="privateRateNzd" name="privateRateNzd" type="number" min="0" step="0.01"${attr("value", (coach().privateRateNzd / 100).toFixed(2))} required=""/></div> <div class="field"><label class="label" for="groupRateNzd">Group rate (NZD) *</label> <input id="groupRateNzd" name="groupRateNzd" type="number" min="0" step="0.01"${attr("value", (coach().groupRateNzd / 100).toFixed(2))} required=""/></div></div> <div class="field"><label class="label" for="address">Map pin location</label> <div class="autocomplete-wrap svelte-109ment"><input id="address" name="address" type="text"${attr("value", addressQuery)} placeholder="Search NZ address, e.g. 40 Halifax St Nelson" autocomplete="off"/> `);
    if (suggestions.length > 0) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<ul class="suggestions svelte-109ment"><!--[-->`);
      const each_array = ensure_array_like(suggestions);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let s = each_array[$$index];
        $$renderer2.push(`<li class="svelte-109ment"><button type="button" class="svelte-109ment">${escape_html(s.display_name)}</button></li>`);
      }
      $$renderer2.push(`<!--]--></ul>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (pinLat !== null) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<p class="hint svelte-109ment">Pin set at ${escape_html(pinLat.toFixed(3))}, ${escape_html(pinLng?.toFixed(3))}. Search above to move it.</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<p class="hint svelte-109ment">No pin set. Search to add one. Not shown publicly.</p>`);
    }
    $$renderer2.push(`<!--]--> <input type="hidden" name="latitude"${attr("value", pinLat ?? "")}/> <input type="hidden" name="longitude"${attr("value", pinLng ?? "")}/></div> <div class="field"><label class="label" for="bio">Bio</label> <textarea id="bio" name="bio" rows="4">`);
    const $$body = escape_html(coach().bio ?? "");
    if ($$body) {
      $$renderer2.push(`${$$body}`);
    }
    $$renderer2.push(`</textarea></div> <div class="field"><label class="label" for="photoUrl">Photo URL</label> <input id="photoUrl" name="photoUrl" type="text"${attr("value", coach().photoUrl ?? "")}/></div> <div class="field"><label class="label" for="instagram">Instagram handle</label> <input id="instagram" name="instagram" type="text"${attr("value", coach().instagram ?? "")}/></div> <div class="field"><label class="label" for="specialties">Specialties (comma-separated)</label> <input id="specialties" name="specialties" type="text"${attr("value", coach().specialties.join(", "))} placeholder="e.g. Beginner, Tricks, Competition"/></div> <div class="field" style="display:flex; align-items:center; gap:10px;"><input id="isActive" name="isActive" type="checkbox" style="width:auto;"${attr("checked", coach().isActive, true)}/> <label for="isActive" style="margin:0; font-size: var(--text-sm); color: var(--color-text-muted);">Active</label></div> <button class="btn btn-primary" type="submit">Save Changes</button></form></div>`);
  });
}
export {
  _page as default
};
