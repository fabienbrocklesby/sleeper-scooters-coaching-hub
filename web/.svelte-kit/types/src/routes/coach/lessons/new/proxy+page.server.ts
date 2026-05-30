// @ts-nocheck
import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load = async ({ locals, cookies }: Parameters<PageServerLoad>[0]) => {
  if (!locals.user || locals.user.role !== 'coach') {
    redirect(302, '/login')
  }
  const cookie = cookies.get('session') ?? ''
  const [profile, { parks }] = await Promise.all([
    api.getMyProfile(cookie),
    api.getCoachSkateparks(cookie)
  ])
  return { parks, city: profile.city }
}

export const actions = {
  default: async ({ request, cookies, locals }: import('./$types').RequestEvent) => {
    if (!locals.user || locals.user.role !== 'coach') {
      redirect(302, '/login')
    }
    const cookie = cookies.get('session') ?? ''
    const formData = await request.formData()

    const title = (formData.get('title') as string)?.trim()
    const description = (formData.get('description') as string)?.trim() || null
    const locationName = (formData.get('locationName') as string)?.trim()
    const city = (formData.get('city') as string)?.trim()
    const startsAtRaw = formData.get('startsAt') as string
    const durationMinutes = parseInt(formData.get('durationMinutes') as string, 10)
    const maxParticipants = parseInt(formData.get('maxParticipants') as string, 10)

    const formValues = {
      title, description, locationName, city,
      startsAt: startsAtRaw,
      durationMinutes: isNaN(durationMinutes) ? undefined : durationMinutes,
      maxParticipants: isNaN(maxParticipants) ? undefined : maxParticipants,
    }

    if (!title || !locationName || !city || !startsAtRaw) {
      return fail(400, { error: 'Title, location, and start time are required.', ...formValues })
    }

    if (isNaN(durationMinutes) || durationMinutes < 1) {
      return fail(400, { error: 'Duration must be a positive number.', ...formValues })
    }

    if (isNaN(maxParticipants) || maxParticipants < 1) {
      return fail(400, { error: 'Max participants must be a positive number.', ...formValues })
    }

    const startsAt = new Date(startsAtRaw).toISOString()

    try {
      await api.createLesson(
        { title, description, locationName, city, startsAt, durationMinutes, maxParticipants },
        cookie
      )
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to create lesson.', ...formValues })
    }

    redirect(302, '/coach/lessons')
  }
}
;null as any as Actions;