// @ts-nocheck
import type { PageServerLoad } from './$types'
import { api } from '$lib/api.js'
import { error } from '@sveltejs/kit'

export const load = async ({ params, cookies }: Parameters<PageServerLoad>[0]) => {
  const session = cookies.get('session')

  try {
    const coach = await api.getCoach(params.id, session)
    const minDays = coach.bookingWindowMinDays ?? 1
    const maxDays = coach.bookingWindowMaxDays ?? 30
    const fromDate = new Date(Date.now() + minDays * 86400000)
    const toDate = new Date(Date.now() + maxDays * 86400000)
    const slotDays = await api.getSlots(
      params.id,
      fromDate.toISOString().split('T')[0],
      toDate.toISOString().split('T')[0],
      session
    )
    return { coach, slotDays }
  } catch {
    error(404, 'Coach not found')
  }
}
