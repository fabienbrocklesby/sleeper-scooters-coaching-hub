// @ts-nocheck
import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load = async ({ locals, cookies }: Parameters<PageServerLoad>[0]) => {
  if (!locals.user || locals.user.role !== 'coach') redirect(302, '/login')
  const cookie = cookies.get('session') ?? ''
  return await api.getCoachSkateparks(cookie)
}

export const actions = {
  addPark: async ({ request, cookies, locals }: import('./$types').RequestEvent) => {
    if (!locals.user || locals.user.role !== 'coach') redirect(302, '/login')
    const cookie = cookies.get('session') ?? ''
    const data = await request.formData()
    const name = (data.get('name') as string)?.trim()
    if (!name) return fail(400, { error: 'Park name is required.' })
    try {
      await api.createCoachSkatepark(name, cookie)
      return { success: 'Park added.' }
    } catch (e) {
      return fail(500, { error: String(e) })
    }
  },
  deletePark: async ({ request, cookies, locals }: import('./$types').RequestEvent) => {
    if (!locals.user || locals.user.role !== 'coach') redirect(302, '/login')
    const cookie = cookies.get('session') ?? ''
    const data = await request.formData()
    const id = data.get('id') as string
    if (!id) return fail(400, { error: 'ID required.' })
    try {
      await api.deleteCoachSkatepark(id, cookie)
      return { success: 'Park removed.' }
    } catch (e) {
      return fail(500, { error: String(e) })
    }
  },
  setExclusions: async ({ request, cookies, locals }: import('./$types').RequestEvent) => {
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
;null as any as Actions;