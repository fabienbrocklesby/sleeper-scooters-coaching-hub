// @ts-nocheck
import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load = async ({ locals, cookies }: Parameters<PageServerLoad>[0]) => {
  if (!locals.user || locals.user.role !== 'coach') {
    redirect(302, '/login')
  }
  const cookie = cookies.get('session') ?? ''
  const [bookings, lessons, requests] = await Promise.all([
    api.getMyBookings(cookie),
    api.getMyLessons(cookie),
    api.getMyFriendGroupRequests(cookie),
  ])
  return { bookings, lessons, requests }
}

export const actions = {
  approveFriendGroup: async ({ request, cookies, locals }: import('./$types').RequestEvent) => {
    if (!locals.user || locals.user.role !== 'coach') redirect(302, '/login')
    const cookie = cookies.get('session') ?? ''
    const formData = await request.formData()
    const id = formData.get('id') as string
    try {
      await api.approveFriendGroupRequest(id, cookie)
      return { success: 'approved' as const }
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to approve.' })
    }
  },

  rejectFriendGroup: async ({ request, cookies, locals }: import('./$types').RequestEvent) => {
    if (!locals.user || locals.user.role !== 'coach') redirect(302, '/login')
    const cookie = cookies.get('session') ?? ''
    const formData = await request.formData()
    const id = formData.get('id') as string
    try {
      await api.rejectFriendGroupRequest(id, cookie)
      return { success: 'rejected' as const }
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to reject.' })
    }
  },
}
;null as any as Actions;