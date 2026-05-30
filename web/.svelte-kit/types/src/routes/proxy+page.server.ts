// @ts-nocheck
import type { PageServerLoad } from './$types'
import { api } from '$lib/api.js'

export const load = async () => {
  try {
    const coaches = await api.getCoaches()
    return { coaches }
  } catch {
    return { coaches: [] }
  }
}
;null as any as PageServerLoad;