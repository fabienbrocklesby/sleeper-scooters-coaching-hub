import type { Actions, PageServerLoad } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ locals }) => {
  if (locals.user) {
    redirect(302, locals.user.role === 'admin' ? '/admin' : '/coach')
  }
  return {}
}

export const actions: Actions = {
  default: async ({ request, cookies }) => {
    const data = await request.formData()
    const email = data.get('email') as string
    const password = data.get('password') as string

    if (!email || !password) {
      return fail(400, { error: 'Email and password required' })
    }

    try {
      // The API sets the cookie on the response — we need to forward it
      const res = await fetch(`${process.env.INTERNAL_API_URL ?? ''}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      if (!res.ok) {
        return fail(401, { error: 'Invalid email or password' })
      }

      const setCookieHeader = res.headers.get('set-cookie')
      if (setCookieHeader) {
        // Parse and forward the session cookie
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

      const { role } = await res.json()
      redirect(302, role === 'admin' ? '/admin' : '/coach')
    } catch (err) {
      if (err instanceof Response || (err as { status?: number }).status === 302) throw err
      return fail(500, { error: 'Login failed. Please try again.' })
    }
  }
}
