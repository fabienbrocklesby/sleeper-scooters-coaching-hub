// @ts-nocheck
import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load = async ({ locals, cookies }: Parameters<PageServerLoad>[0]) => {
  if (!locals.user || locals.user.role !== 'coach') {
    redirect(302, '/login')
  }
  const cookie = cookies.get('session') ?? ''
  const profile = await api.getMyProfile(cookie)
  return { profile }
}

export const actions = {
  default: async ({ request, cookies, locals }: import('./$types').RequestEvent) => {
    if (!locals.user || locals.user.role !== 'coach') {
      redirect(302, '/login')
    }
    const cookie = cookies.get('session') ?? ''
    const formData = await request.formData()

    const bio = (formData.get('bio') as string)?.trim() || null
    const photoUrl = (formData.get('photoUrl') as string)?.trim() || null
    const instagram = (formData.get('instagram') as string)?.trim() || null
    const specialtiesRaw = (formData.get('specialties') as string)?.trim()
    const groupMaxParticipantsRaw = parseInt(formData.get('groupMaxParticipants') as string, 10)
    const groupMaxParticipants = isNaN(groupMaxParticipantsRaw)
      ? 8
      : Math.min(Math.max(1, groupMaxParticipantsRaw), 8)
    const bookingWindowMinDaysRaw = parseInt(formData.get('bookingWindowMinDays') as string, 10)
    const bookingWindowMaxDaysRaw = parseInt(formData.get('bookingWindowMaxDays') as string, 10)
    const bookingWindowMinDays = isNaN(bookingWindowMinDaysRaw) ? undefined : Math.min(Math.max(1, bookingWindowMinDaysRaw), 365)
    const bookingWindowMaxDays = isNaN(bookingWindowMaxDaysRaw) ? undefined : Math.min(Math.max(1, bookingWindowMaxDaysRaw), 365)
    const friendGroupMinParticipantsRaw = formData.get('friendGroupMinParticipants') as string
    const friendGroupMinParticipants = parseInt(friendGroupMinParticipantsRaw, 10)

    const specialties = specialtiesRaw
      ? specialtiesRaw.split(',').map(s => s.trim()).filter(Boolean)
      : []

    try {
      await api.updateMyProfile(
        { bio, photoUrl, instagram, specialties, groupMaxParticipants, bookingWindowMinDays, bookingWindowMaxDays, ...(isNaN(friendGroupMinParticipants) ? {} : { friendGroupMinParticipants }) },
        cookie
      )
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to update profile.' })
    }

    return { success: true }
  }
}
;null as any as Actions;