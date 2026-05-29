import type { PageServerLoad } from './$types'
import { api } from '$lib/api.js'
import { error } from '@sveltejs/kit'

export const load: PageServerLoad = async ({ params, cookies }) => {
  const session = cookies.get('session')

  try {
    const [coach, slotDays] = await Promise.all([
      api.getCoach(params.id, session),
      api.getSlots(
        params.id,
        new Date().toISOString().split('T')[0],
        new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        session
      )
    ])
    return { coach, slotDays }
  } catch {
    error(404, 'Coach not found')
  }
}
