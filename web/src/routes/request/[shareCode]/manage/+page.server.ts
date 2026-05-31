import type { PageServerLoad, Actions } from './$types'
import { fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ params, url }) => {
  const token = url.searchParams.get('token') ?? ''
  if (!token) return { manage: null, token: '', error: 'Missing manage token.' }

  try {
    const manage = await api.getFriendGroupManage(params.shareCode, token)
    return { manage, token, error: null }
  } catch {
    return { manage: null, token, error: 'Access denied. Check your manage link.' }
  }
}

export const actions: Actions = {
  invite: async ({ params, request, url }) => {
    const formData = await request.formData()
    const token = (formData.get('token') as string)?.trim()
    const rawEmails = (formData.get('emails') as string)?.trim()

    if (!token) return fail(400, { error: 'Missing manage token.', sent: null })
    if (!rawEmails) return fail(400, { error: 'Enter at least one email address.', sent: null })

    const emails = rawEmails
      .split(/[\s,;]+/)
      .map(e => e.trim())
      .filter(Boolean)

    if (emails.length === 0) return fail(400, { error: 'No valid emails found.', sent: null })

    try {
      const result = await api.inviteFriendGroup(params.shareCode, token, emails)
      return { sent: result.sent, skipped: result.skipped, error: null }
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to send invites.', sent: null })
    }
  }
}
