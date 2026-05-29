import type { PageServerLoad, Actions } from './$types'
import { redirect, fail, error } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ locals, cookies, params }) => {
  if (!locals.user || locals.user.role !== 'admin') {
    redirect(302, '/login')
  }
  const cookie = cookies.get('session') ?? ''
  const coaches = await api.adminGetCoaches(cookie)
  const coach = coaches.find((c) => c.id === params.id)
  if (!coach) {
    error(404, 'Coach not found')
  }
  return { coach }
}

export const actions: Actions = {
  update: async ({ request, cookies, locals, params }) => {
    if (!locals.user || locals.user.role !== 'admin') {
      redirect(302, '/login')
    }
    const cookie = cookies.get('session') ?? ''
    const data = await request.formData()

    const name = (data.get('name') as string | null)?.trim()
    const city = (data.get('city') as string | null)?.trim()
    const hourlyRateDollars = parseFloat((data.get('hourlyRate') as string) ?? '0')
    const bio = (data.get('bio') as string | null)?.trim() || null
    const photoUrl = (data.get('photoUrl') as string | null)?.trim() || null
    const instagram = (data.get('instagram') as string | null)?.trim() || null
    const specialtiesRaw = (data.get('specialties') as string | null)?.trim() ?? ''
    const isActive = data.get('isActive') === 'on'

    if (!name || !city) {
      return fail(400, { error: 'Name and city are required.' })
    }

    if (isNaN(hourlyRateDollars) || hourlyRateDollars < 0) {
      return fail(400, { error: 'Hourly rate must be a valid number.' })
    }

    const specialties = specialtiesRaw
      ? specialtiesRaw.split(',').map((s) => s.trim()).filter(Boolean)
      : []

    const hourlyRate = Math.round(hourlyRateDollars * 100)

    try {
      await api.adminUpdateCoach(
        params.id,
        { name, city, hourlyRate, bio, photoUrl, instagram, specialties, isActive },
        cookie
      )
      return { success: 'Coach updated successfully.' }
    } catch (e) {
      return fail(400, { error: String(e) })
    }
  }
}
