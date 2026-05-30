// @ts-nocheck
import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load = async ({ locals, cookies }: Parameters<PageServerLoad>[0]) => {
  if (!locals.user || locals.user.role !== 'coach') {
    redirect(302, '/login')
  }
  const cookie = cookies.get('session') ?? ''
  const lessons = await api.getMyLessons(cookie)
  return { lessons }
}

export const actions = {
  cancel: async ({ request, cookies, locals }: import('./$types').RequestEvent) => {
    if (!locals.user || locals.user.role !== 'coach') {
      redirect(302, '/login')
    }
    const cookie = cookies.get('session') ?? ''
    const formData = await request.formData()
    const id = formData.get('id') as string

    if (!id) {
      return fail(400, { error: 'Missing lesson ID.' })
    }

    try {
      await api.cancelLesson(id, cookie)
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to cancel lesson.' })
    }

    return { success: true }
  }
}
;null as any as Actions;