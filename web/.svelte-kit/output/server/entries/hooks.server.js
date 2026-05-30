import { a as api } from "../chunks/api.js";
const handle = async ({ event, resolve }) => {
  const session = event.cookies.get("session");
  if (session) {
    try {
      event.locals.user = await api.getMe(session);
    } catch {
      event.locals.user = null;
    }
  } else {
    event.locals.user = null;
  }
  return resolve(event);
};
export {
  handle
};
