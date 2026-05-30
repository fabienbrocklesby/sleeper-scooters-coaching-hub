import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== 'admin') redirect(302, '/login')
  const cookie = cookies.get('session') ?? ''
  const skateparks = await api.adminGetSkateparks(cookie)
  return { skateparks }
}

export const actions: Actions = {
  create: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'admin') redirect(302, '/login')
    const cookie = cookies.get('session') ?? ''
    const data = await request.formData()
    const name = (data.get('name') as string)?.trim()
    const city = (data.get('city') as string)?.trim()
    if (!name || !city) return fail(400, { error: 'Name and city are required.' })
    try {
      await api.adminCreateSkatepark({ name, city }, cookie)
      return { success: 'Skatepark created.' }
    } catch (e) {
      return fail(400, { error: String(e) })
    }
  },
  delete: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'admin') redirect(302, '/login')
    const cookie = cookies.get('session') ?? ''
    const data = await request.formData()
    const id = data.get('id') as string
    if (!id) return fail(400, { error: 'ID required.' })
    try {
      await api.adminDeleteSkatepark(id, cookie)
      return { success: 'Skatepark deleted.' }
    } catch (e) {
      return fail(400, { error: String(e) })
    }
  }
}
