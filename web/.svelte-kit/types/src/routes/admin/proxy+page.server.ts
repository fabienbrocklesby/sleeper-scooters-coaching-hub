// @ts-nocheck
import type { PageServerLoad } from './$types'
import { redirect } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load = async ({ locals, cookies }: Parameters<PageServerLoad>[0]) => {
  if (!locals.user || locals.user.role !== 'admin') {
    redirect(302, '/login')
  }
  const cookie = cookies.get('session') ?? ''
  const bookings = await api.adminGetBookings({}, cookie)
  return { bookings }
}
