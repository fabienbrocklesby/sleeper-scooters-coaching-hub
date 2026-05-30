// @ts-nocheck
import type { PageServerLoad, Actions } from './$types'
import { fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load = async ({ params }: Parameters<PageServerLoad>[0]) => {
  try {
    const request = await api.getFriendGroupRequest(params.shareCode)
    return { request, error: null }
  } catch {
    return { request: null, error: 'Request not found.' }
  }
}

export const actions = {
  signup: async ({ params, request }: import('./$types').RequestEvent) => {
    const formData = await request.formData()
    const parentName = (formData.get('parentName') as string)?.trim()
    const parentEmail = (formData.get('parentEmail') as string)?.trim()
    const childName = (formData.get('childName') as string)?.trim()
    const childAgeRaw = formData.get('childAge') as string
    const notes = (formData.get('notes') as string)?.trim() || undefined
    const childAge = childAgeRaw ? parseInt(childAgeRaw, 10) : undefined

    if (!parentName || !parentEmail || !childName) {
      return fail(400, { error: 'Name, email, and child name are required.' })
    }

    try {
      await api.joinFriendGroup(params.shareCode, { parentName, parentEmail, childName, childAge, notes })
      return { joined: true }
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to join. Please try again.' })
    }
  }
}
;null as any as Actions;