// @ts-nocheck
import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load = async ({ locals, cookies }: Parameters<PageServerLoad>[0]) => {
  if (!locals.user || locals.user.role !== 'coach') {
    redirect(302, '/login')
  }
  const cookie = cookies.get('session') ?? ''
  const [availability, { parks, exclusions }] = await Promise.all([
    api.getMyAvailability(cookie),
    api.getCoachSkateparks(cookie)
  ])
  return { availability, parks, exclusions }
}

export const actions = {
  default: async ({ request, cookies, locals }: import('./$types').RequestEvent) => {
    if (!locals.user || locals.user.role !== 'coach') {
      redirect(302, '/login')
    }
    const cookie = cookies.get('session') ?? ''
    const formData = await request.formData()
    const slotsJson = formData.get('slots') as string
    const exclusionsJson = formData.get('exclusions') as string

    let slots: { dayOfWeek: number; startTime: string; endTime: string }[]
    let exclusions: { dayOfWeek: number; skateparkId: string }[] = []
    try {
      slots = JSON.parse(slotsJson)
      if (exclusionsJson) exclusions = JSON.parse(exclusionsJson)
    } catch {
      return fail(400, { error: 'Invalid data.' })
    }

    try {
      await Promise.all([
        api.setMyAvailability(slots, cookie),
        api.setCoachSkateparkExclusions(exclusions, cookie)
      ])
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to save availability.' })
    }

    return { success: true }
  }
}
;null as any as Actions;