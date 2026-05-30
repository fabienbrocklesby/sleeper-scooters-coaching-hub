import { k as attr_class, a7 as store_get, ab as unsubscribe_stores } from "../../../chunks/renderer.js";
import { p as page } from "../../../chunks/stores.js";
import "../../../chunks/api.js";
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
export {
  _layout as default
};
