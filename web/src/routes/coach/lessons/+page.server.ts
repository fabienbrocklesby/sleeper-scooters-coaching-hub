import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== 'coach') {
    redirect(302, '/login')
  }
  const cookie = cookies.get('session') ?? ''
  const [lessons, bookings] = await Promise.all([
    api.getMyLessons(cookie),
    api.getMyBookings(cookie),
  ])
  return { lessons, bookings }
}

export const actions: Actions = {
  cancel: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'coach') {
      redirect(302, '/login')
    }
    const cookie = cookies.get('session') ?? ''
    const formData = await request.formData()
    const id = formData.get('id') as string

    if (!id) {
      return fail(400, { error: 'Missing lesson ID.' })
    }

    try {
      await api.cancelLesson(id, cookie)
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to cancel lesson.' })
    }

    return { success: true }
  }
}
