import { I as escape_html } from './renderer-BqnEwNkF.js';
import { p as page } from './index2-B41B1418.js';
import './state.svelte-Ck3s9-Wg.js';
import './root-CyzJir5u.js';
import '@sveltejs/kit/internal/server';
import '@sveltejs/kit/internal';
import './index-LPNn6oP2.js';

function Error($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<h1>${escape_html(page.status)}</h1> <p>${escape_html(page.error?.message)}</p>`);
  });
}

export { Error as default };
//# sourceMappingURL=error.svelte-D6KaB6BM.js.map
