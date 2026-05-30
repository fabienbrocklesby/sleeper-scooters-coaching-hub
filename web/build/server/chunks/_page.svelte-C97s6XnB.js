import { W as head, I as escape_html, F as ensure_array_like, n as attr } from './renderer-BqnEwNkF.js';
import '@sveltejs/kit/internal';
import './root-CyzJir5u.js';
import '@sveltejs/kit/internal/server';
import './state.svelte-Ck3s9-Wg.js';

function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data, form } = $$props;
    head("p59ciz", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>My Parks — Sleeper Coaching</title>`);
      });
    });
    $$renderer2.push(`<div class="page-header"><h1>My Parks</h1> <p>List the skateparks local to you. Set which days you're at each park on the <a href="/coach/availability">Availability</a> page.</p></div> `);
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
    $$renderer2.push(`<!--]--> <div class="form-panel"><h2 style="font-size: var(--text-base); font-weight: 700; margin-bottom: 16px;">My skateparks</h2> `);
    if (data.parks.length > 0) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="park-list svelte-p59ciz"><!--[-->`);
      const each_array = ensure_array_like(data.parks);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let park = each_array[$$index];
        $$renderer2.push(`<div class="park-row svelte-p59ciz"><span class="park-row-name svelte-p59ciz">${escape_html(park.name)}</span> <form method="POST" action="?/deletePark" style="display:inline;"><input type="hidden" name="id"${attr("value", park.id)}/> <button class="btn btn-ghost delete-btn svelte-p59ciz" type="submit">Remove</button></form></div>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<p style="color: var(--color-text-muted); font-size: var(--text-sm); margin-bottom: 16px;">No parks added yet.</p>`);
    }
    $$renderer2.push(`<!--]--> <form method="POST" action="?/addPark" class="add-form svelte-p59ciz"><input name="name" type="text" placeholder="Park name, e.g. Riverside Skatepark" required="" class="svelte-p59ciz"/> <button class="btn btn-primary" type="submit">Add park</button></form></div>`);
  });
}

export { _page as default };
//# sourceMappingURL=_page.svelte-C97s6XnB.js.map
