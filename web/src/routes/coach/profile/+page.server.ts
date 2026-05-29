import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== 'coach') {
    redirect(302, '/login')
  }
  const cookie = cookies.get('session') ?? ''
  const profile = await api.getMyProfile(cookie)
  return { profile }
}

export const actions: Actions = {
  default: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'coach') {
      redirect(302, '/login')
    }
    const cookie = cookies.get('session') ?? ''
    const formData = await request.formData()

    const name = (formData.get('name') as string)?.trim()
    const bio = (formData.get('bio') as string)?.trim() || null
    const photoUrl = (formData.get('photoUrl') as string)?.trim() || null
    const city = (formData.get('city') as string)?.trim()
    const instagram = (formData.get('instagram') as string)?.trim() || null
    const specialtiesRaw = (formData.get('specialties') as string)?.trim()
    const hourlyRateInput = parseFloat(formData.get('hourlyRate') as string)
    const isActive = formData.get('isActive') === 'on'

    const formValues = {
      name, bio, photoUrl, city, instagram,
      specialties: specialtiesRaw,
      hourlyRate: isNaN(hourlyRateInput) ? undefined : hourlyRateInput,
      isActive,
    }

    if (!name || !city) {
      return fail(400, { error: 'Name and city are required.', ...formValues })
    }

    if (isNaN(hourlyRateInput) || hourlyRateInput < 0) {
      return fail(400, { error: 'Hourly rate must be a non-negative number.', ...formValues })
    }

    const specialties = specialtiesRaw
      ? specialtiesRaw.split(',').map(s => s.trim()).filter(Boolean)
      : []

    // Hourly rate stored in cents
    const hourlyRate = Math.round(hourlyRateInput * 100)

    try {
      await api.updateMyProfile(
        { name, bio, photoUrl, city, instagram, specialties, hourlyRate, isActive },
        cookie
      )
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to update profile.', ...formValues })
    }

    return { success: true }
  }
}
