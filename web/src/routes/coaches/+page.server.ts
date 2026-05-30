import type { PageServerLoad } from './$types'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async () => {
  try {
    const coaches = await api.getCoaches()
    return { coaches }
  } catch {
    return { coaches: [] }
  }
}
