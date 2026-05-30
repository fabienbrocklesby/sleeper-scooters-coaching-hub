import { W as head, I as escape_html, F as ensure_array_like, y as derived, n as attr, ao as stringify, am as ssr_context } from './renderer-BqnEwNkF.js';

function onDestroy(fn) {
  /** @type {SSRContext} */
  ssr_context.r.on_destroy(fn);
}
function NZMap($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    onDestroy(() => {
    });
    head("1mapt42", $$renderer2, ($$renderer3) => {
      $$renderer3.push(`<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin=""/>`);
    });
    $$renderer2.push(`<div class="map-wrap svelte-1mapt42"><div class="map-el svelte-1mapt42"></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function CoachCard($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { coach } = $$props;
    const rateDisplay = derived(() => `$${(coach.privateRateNzd / 100).toFixed(0)}/hr`);
    $$renderer2.push(`<a${attr("href", `/coaches/${stringify(coach.id)}`)} class="coach-card svelte-lyyfik"><div class="photo-wrap svelte-lyyfik">`);
    if (coach.photoUrl) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<img${attr("src", coach.photoUrl)}${attr("alt", coach.name)} class="photo svelte-lyyfik"/>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<div class="photo-placeholder svelte-lyyfik"><span>${escape_html(coach.name[0])}</span></div>`);
    }
    $$renderer2.push(`<!--]--></div> <div class="info svelte-lyyfik"><div class="name svelte-lyyfik">${escape_html(coach.name)}</div> <div class="city svelte-lyyfik">${escape_html(coach.city)}</div> `);
    if (coach.specialties.length > 0) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="specialties svelte-lyyfik"><!--[-->`);
      const each_array = ensure_array_like(coach.specialties.slice(0, 3));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let spec = each_array[$$index];
        $$renderer2.push(`<span class="pill">${escape_html(spec)}</span>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="footer svelte-lyyfik"><span class="rate svelte-lyyfik">${escape_html(rateDisplay())}</span> <span class="cta svelte-lyyfik">Book now →</span></div></div></a>`);
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data } = $$props;
    let allCoaches = derived(() => data.coaches ?? []);
    let filterResult = null;
    let filterActive = derived(() => filterResult !== null);
    let displayCoaches = derived(() => allCoaches());
    head("1uha8ag", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Sleeper Coaching — Find a scooter coach near you</title>`);
      });
      $$renderer3.push(`<meta name="description" content="Book a scooter coaching lesson with a sponsored Sleeper rider near you."/>`);
    });
    $$renderer2.push(`<div class="page svelte-1uha8ag"><section class="hero svelte-1uha8ag"><div class="hero-inner svelte-1uha8ag"><div class="hero-badge svelte-1uha8ag">Sleeper Scooters</div> <h1 class="svelte-1uha8ag">Find your kid<br/>a scooter coach</h1> <p class="hero-sub svelte-1uha8ag">Book a private or group lesson with a sponsored Sleeper rider near you.
        Real coaching, real progression.</p> <a href="#find" class="btn btn-primary hero-cta svelte-1uha8ag">Find a coach</a> <div class="trust-strip svelte-1uha8ag"><span>Private lessons</span> <span class="dot svelte-1uha8ag">·</span> <span>Group sessions</span> <span class="dot svelte-1uha8ag">·</span> <span>All skill levels</span></div></div></section> <section class="map-section svelte-1uha8ag" id="find"><div class="container svelte-1uha8ag"><div class="section-head svelte-1uha8ag"><h2 class="svelte-1uha8ag">Find a coach near you</h2> <p class="svelte-1uha8ag">Click anywhere on the map to see coaches in that area</p></div> `);
    NZMap($$renderer2, { coaches: allCoaches() });
    $$renderer2.push(`<!----></div></section> <section class="coaches-section svelte-1uha8ag"><div class="container svelte-1uha8ag"><div class="coaches-head svelte-1uha8ag">`);
    if (filterActive()) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<h2 class="svelte-1uha8ag">${escape_html(displayCoaches().length)}
            ${escape_html(displayCoaches().length === 1 ? "coach" : "coaches")} near your selection</h2>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<h2 class="svelte-1uha8ag">All coaches</h2>`);
    }
    $$renderer2.push(`<!--]--></div> `);
    if (displayCoaches().length > 0) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="coaches-grid svelte-1uha8ag"><!--[-->`);
      const each_array = ensure_array_like(displayCoaches());
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let coach = each_array[$$index];
        CoachCard($$renderer2, { coach });
      }
      $$renderer2.push(`<!--]--></div>`);
    } else if (filterActive()) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div class="empty-state svelte-1uha8ag"><p class="svelte-1uha8ag">No coaches in this area yet.</p> <p class="svelte-1uha8ag">Try clicking a different spot, or clear your selection to see everyone.</p></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<div class="empty-state svelte-1uha8ag"><p>No coaches available yet — check back soon.</p></div>`);
    }
    $$renderer2.push(`<!--]--></div></section></div>`);
  });
}

export { _page as default };
//# sourceMappingURL=_page.svelte-tv9BNday.js.map
