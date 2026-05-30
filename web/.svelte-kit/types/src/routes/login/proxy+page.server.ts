// @ts-nocheck
import type { Actions, PageServerLoad } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { env } from '$env/dynamic/private'
import { api } from '$lib/api.js'

export const load = async ({ locals }: Parameters<PageServerLoad>[0]) => {
  if (locals.user) {
    redirect(302, locals.user.role === 'admin' ? '/admin' : '/coach')
  }
  return {}
}

export const actions = {
  default: async ({ request, cookies }: import('./$types').RequestEvent) => {
    const data = await request.formData()
    const email = data.get('email') as string
    const password = data.get('password') as string

    if (!email || !password) {
      return fail(400, { error: 'Email and password required' })
    }

    let role: string
    try {
      const res = await fetch(`${env.INTERNAL_API_URL ?? ''}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      if (!res.ok) {
        return fail(401, { error: 'Invalid email or password' })
      }

      const setCookieHeader = res.headers.get('set-cookie')
      if (setCookieHeader) {
        const match = setCookieHeader.match(/session=([^;]+)/)
        if (match) {
          cookies.set('session', match[1], {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 15,
            secure: process.env.NODE_ENV === 'production'
          })
        }
      }

      const body = await res.json()
      role = body.role
    } catch {
      return fail(500, { error: 'Login failed. Please try again.' })
    }

    redirect(302, role === 'admin' ? '/admin' : '/coach')
  }
}
;null as any as Actions;