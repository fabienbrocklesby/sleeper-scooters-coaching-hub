import './state.svelte-Ck3s9-Wg.js';
import '@sveltejs/kit/internal';
import './root-CyzJir5u.js';
import { w as writable } from './index-LPNn6oP2.js';
import '@sveltejs/kit/internal/server';
import { O as getContext } from './renderer-BqnEwNkF.js';

function create_updated_store() {
  const { set, subscribe } = writable(false);
  {
    return {
      subscribe,
      // eslint-disable-next-line @typescript-eslint/require-await
      check: async () => false
    };
  }
}
const stores = {
  updated: /* @__PURE__ */ create_updated_store()
};
({
  check: stores.updated.check
});
function context() {
  return getContext("__request__");
}
const page$1 = {
  get error() {
    return context().page.error;
  },
  get status() {
    return context().page.status;
  },
  get url() {
    return context().page.url;
  }
};
const page = page$1;

export { page as p };
//# sourceMappingURL=index2-B41B1418.js.map
