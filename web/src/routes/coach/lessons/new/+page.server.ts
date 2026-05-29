import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.user || locals.user.role !== 'coach') {
    redirect(302, '/login')
  }
  return {}
}

export const actions: Actions = {
  default: async ({ request, cookies, locals }) => {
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
    const priceInput = parseFloat(formData.get('priceNzd') as string)

    const formValues = {
      title, description, locationName, city,
      startsAt: startsAtRaw,
      durationMinutes: isNaN(durationMinutes) ? undefined : durationMinutes,
      maxParticipants: isNaN(maxParticipants) ? undefined : maxParticipants,
      priceNzd: isNaN(priceInput) ? undefined : priceInput,
    }

    if (!title || !locationName || !city || !startsAtRaw) {
      return fail(400, { error: 'Title, location, city, and start time are required.', ...formValues })
    }

    if (isNaN(durationMinutes) || durationMinutes < 1) {
      return fail(400, { error: 'Duration must be a positive number.', ...formValues })
    }

    if (isNaN(maxParticipants) || maxParticipants < 1) {
      return fail(400, { error: 'Max participants must be a positive number.', ...formValues })
    }

    if (isNaN(priceInput) || priceInput < 0) {
      return fail(400, { error: 'Price must be a non-negative number.', ...formValues })
    }

    // Convert datetime-local to ISO string
    const startsAt = new Date(startsAtRaw).toISOString()
    // Price stored in cents
    const priceNzd = Math.round(priceInput * 100)

    try {
      await api.createLesson(
        { title, description, locationName, city, startsAt, durationMinutes, maxParticipants, priceNzd },
        cookie
      )
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to create lesson.', ...formValues })
    }

    redirect(302, '/coach/lessons')
  }
}
