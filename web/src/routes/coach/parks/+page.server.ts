import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== 'coach') redirect(302, '/login')
  const cookie = cookies.get('session') ?? ''
  return await api.getCoachSkateparks(cookie)
}

export const actions: Actions = {
  setParks: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'coach') redirect(302, '/login')
    const cookie = cookies.get('session') ?? ''
    const data = await request.formData()
    const parkIds = data.getAll('parkIds') as string[]
    try {
      await api.setCoachSkateparks(parkIds, cookie)
      return { success: 'Parks saved.' }
    } catch (e) {
      return fail(500, { error: String(e) })
    }
  },
  setExclusions: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'coach') redirect(302, '/login')
    const cookie = cookies.get('session') ?? ''
    const data = await request.formData()
    const rawExclusions = data.getAll('exclusion') as string[]
    const exclusions = rawExclusions
      .map(e => {
        const [day, parkId] = e.split(':')
        return { dayOfWeek: parseInt(day, 10), skateparkId: parkId }
      })
      .filter(e => !isNaN(e.dayOfWeek) && e.skateparkId)
    try {
      await api.setCoachSkateparkExclusions(exclusions, cookie)
      return { success: 'Schedule saved.' }
    } catch (e) {
      return fail(500, { error: String(e) })
    }
  }
}
