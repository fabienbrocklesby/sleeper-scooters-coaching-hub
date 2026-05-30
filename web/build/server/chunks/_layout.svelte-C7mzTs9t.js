import { o as attr_class, an as store_get, au as unsubscribe_stores } from './renderer-BqnEwNkF.js';
import { p as page } from './stores-CPVtZNPh.js';
import './api-CYgxWxVs.js';
import '@sveltejs/kit/internal';
import './root-CyzJir5u.js';
import '@sveltejs/kit/internal/server';
import './state.svelte-Ck3s9-Wg.js';
import './shared-server-C3WdcJCQ.js';

function _layout($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let { data, children } = $$props;
    $$renderer2.push(`<div class="dash-layout"><aside class="dash-sidebar"><div class="logo">Sleeper <span>Coaching</span></div> <nav class="dash-nav"><a href="/coach"${attr_class("", void 0, {
      "active": store_get($$store_subs ??= {}, "$page", page).url.pathname === "/coach"
    })}>My Bookings</a> <a href="/coach/availability"${attr_class("", void 0, {
      "active": store_get($$store_subs ??= {}, "$page", page).url.pathname.startsWith("/coach/availability")
    })}>Availability</a> <a href="/coach/lessons"${attr_class("", void 0, {
      "active": store_get($$store_subs ??= {}, "$page", page).url.pathname.startsWith("/coach/lessons")
    })}>Group Lessons</a> <a href="/coach/parks"${attr_class("", void 0, {
      "active": store_get($$store_subs ??= {}, "$page", page).url.pathname.startsWith("/coach/parks")
    })}>My Parks</a> <a href="/coach/requests"${attr_class("", void 0, {
      "active": store_get($$store_subs ??= {}, "$page", page).url.pathname.startsWith("/coach/requests")
    })}>Friend Requests</a> <a href="/coach/profile"${attr_class("", void 0, {
      "active": store_get($$store_subs ??= {}, "$page", page).url.pathname.startsWith("/coach/profile")
    })}>Profile</a></nav> <button class="btn btn-ghost logout-btn svelte-i08800">Sign out</button></aside> <main class="dash-main">`);
    children($$renderer2);
    $$renderer2.push(`<!----></main></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}

export { _layout as default };
//# sourceMappingURL=_layout.svelte-C7mzTs9t.js.map
