import type { Handle } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const handle: Handle = async ({ event, resolve }) => {
  const session = event.cookies.get('session')

  if (session) {
    try {
      event.locals.user = await api.getMe(session)
    } catch {
      event.locals.user = null
    }
  } else {
    event.locals.user = null
  }

  return resolve(event)
}
