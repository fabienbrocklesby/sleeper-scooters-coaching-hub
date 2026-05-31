import type { PageServerLoad, Actions } from './$types'
import { fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ params }) => {
  try {
    const request = await api.getFriendGroupRequest(params.shareCode)
    return { request, error: null }
  } catch {
    return { request: null, error: 'Request not found.' }
  }
}

export const actions: Actions = {
  signup: async ({ params, request }) => {
    const formData = await request.formData()
    const attendeeName = (formData.get('attendeeName') as string)?.trim()
    const isAdult = formData.get('isAdult') === '1'
    const attendeeEmail = (formData.get('attendeeEmail') as string)?.trim()
    const guardianName = (formData.get('guardianName') as string)?.trim()
    const guardianEmail = (formData.get('guardianEmail') as string)?.trim()
    const guardianPhone = (formData.get('guardianPhone') as string)?.trim()
    const attendeeAgeRaw = formData.get('attendeeAge') as string
    const notes = (formData.get('notes') as string)?.trim() || undefined

    if (!attendeeName) {
      return fail(400, { error: 'Full name is required.' })
    }
    if (isAdult && !attendeeEmail) {
      return fail(400, { error: 'Email is required.' })
    }
    if (!isAdult && (!guardianName || !guardianEmail || !guardianPhone || !attendeeAgeRaw)) {
      return fail(400, { error: 'Guardian name, email, phone, and your age are required.' })
    }

    const parentName = isAdult ? attendeeName : guardianName!
    const parentEmail = isAdult ? attendeeEmail! : guardianEmail!
    const parentPhone = isAdult ? undefined : (guardianPhone || undefined)
    const childAge = !isAdult && attendeeAgeRaw ? parseInt(attendeeAgeRaw, 10) : undefined

    try {
      await api.joinFriendGroup(params.shareCode, {
        parentName,
        parentEmail,
        parentPhone,
        childName: attendeeName,
        childAge,
        notes
      })
      return { joined: true }
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to join. Please try again.' })
    }
  }
}
