import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== 'coach') {
    redirect(302, '/login')
  }
  const cookie = cookies.get('session') ?? ''
  const availability = await api.getMyAvailability(cookie)
  return { availability }
}

export const actions: Actions = {
  default: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'coach') {
      redirect(302, '/login')
    }
    const cookie = cookies.get('session') ?? ''
    const formData = await request.formData()
    const slotsJson = formData.get('slots') as string

    let slots: { dayOfWeek: number; startTime: string; endTime: string }[]
    try {
      slots = JSON.parse(slotsJson)
    } catch {
      return fail(400, { error: 'Invalid slot data.' })
    }

    try {
      await api.setMyAvailability(slots, cookie)
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to save availability.' })
    }

    return { success: true }
  }
}
