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
    const privateRateDollars = parseFloat((data.get('privateRateNzd') as string) ?? '0')
    const groupRateDollars = parseFloat((data.get('groupRateNzd') as string) ?? '0')
    const bio = (data.get('bio') as string | null)?.trim() || null
    const photoUrl = (data.get('photoUrl') as string | null)?.trim() || null
    const instagram = (data.get('instagram') as string | null)?.trim() || null
    const specialtiesRaw = (data.get('specialties') as string | null)?.trim() ?? ''
    const isActive = data.get('isActive') === 'on'
    const latRaw = (data.get('latitude') as string | null)?.trim()
    const lngRaw = (data.get('longitude') as string | null)?.trim()
    const latitude = latRaw ? parseFloat(latRaw) : null
    const longitude = lngRaw ? parseFloat(lngRaw) : null

    if (!name || !city) {
      return fail(400, { error: 'Name and city are required.' })
    }
    if (isNaN(privateRateDollars) || privateRateDollars < 0) {
      return fail(400, { error: 'Private rate must be a valid number.' })
    }
    if (isNaN(groupRateDollars) || groupRateDollars < 0) {
      return fail(400, { error: 'Group rate must be a valid number.' })
    }
    if (latitude !== null && (isNaN(latitude) || latitude < -90 || latitude > 90)) {
      return fail(400, { error: 'Latitude must be between -90 and 90.' })
    }
    if (longitude !== null && (isNaN(longitude) || longitude < -180 || longitude > 180)) {
      return fail(400, { error: 'Longitude must be between -180 and 180.' })
    }

    const specialties = specialtiesRaw
      ? specialtiesRaw.split(',').map((s) => s.trim()).filter(Boolean)
      : []
    const privateRateNzd = Math.round(privateRateDollars * 100)
    const groupRateNzd = Math.round(groupRateDollars * 100)

    try {
      await api.adminUpdateCoach(
        params.id,
        { name, city, privateRateNzd, groupRateNzd, bio, photoUrl, instagram, specialties, isActive, latitude, longitude },
        cookie
      )
      return { success: 'Coach updated successfully.' }
    } catch (e) {
      return fail(400, { error: String(e) })
    }
  }
}
