import type { PageServerLoad, Actions } from './$types'
import { redirect, fail, error } from '@sveltejs/kit'
import { api } from '$lib/api.js'

async function geocodeAddress(address: string): Promise<{ latitude: number; longitude: number } | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Sleeper-Scooters-Coaching-Hub/1.0' }
    })
    if (!res.ok) return null
    const results = await res.json() as Array<{ lat: string; lon: string }>
    if (!results[0]) return null
    return { latitude: parseFloat(results[0].lat), longitude: parseFloat(results[0].lon) }
  } catch {
    return null
  }
}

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
    const address = (data.get('address') as string | null)?.trim() || null
    const isActive = data.get('isActive') === 'on'

    if (!name || !city) {
      return fail(400, { error: 'Name and city are required.' })
    }
    if (isNaN(privateRateDollars) || privateRateDollars < 0) {
      return fail(400, { error: 'Private rate must be a valid number.' })
    }
    if (isNaN(groupRateDollars) || groupRateDollars < 0) {
      return fail(400, { error: 'Group rate must be a valid number.' })
    }

    const specialties = specialtiesRaw
      ? specialtiesRaw.split(',').map((s) => s.trim()).filter(Boolean)
      : []
    const privateRateNzd = Math.round(privateRateDollars * 100)
    const groupRateNzd = Math.round(groupRateDollars * 100)

    // Geocode only if a new address was provided; otherwise leave coordinates unchanged
    const coords = address ? await geocodeAddress(address) : undefined

    const updatePayload: Record<string, unknown> = {
      name, city, privateRateNzd, groupRateNzd, bio, photoUrl, instagram, specialties, isActive
    }
    if (coords !== undefined) {
      updatePayload.latitude = coords?.latitude ?? null
      updatePayload.longitude = coords?.longitude ?? null
    }

    try {
      await api.adminUpdateCoach(params.id, updatePayload, cookie)
      return { success: coords === null && address ? 'Coach updated. Address could not be geocoded — pin unchanged.' : 'Coach updated successfully.' }
    } catch (e) {
      return fail(400, { error: String(e) })
    }
  }
}
