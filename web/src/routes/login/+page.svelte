<script lang="ts">
  import type { ActionData } from './$types'
  import { enhance } from '$app/forms'

  let { form }: { form: ActionData } = $props()
  let submitting = $state(false)
</script>

<svelte:head><title>Login | Sleeper Coaching</title></svelte:head>

<div class="login-page">
  <div class="login-card">
    <div class="login-header">
      <div class="logo">Sleeper <span>Coaching</span></div>
      <p>Admin & coach access</p>
    </div>

    {#if form?.error}
      <div class="alert alert-error">{form.error}</div>
    {/if}

    <form method="POST" use:enhance={() => {
      submitting = true
      return async ({ update }) => { await update(); submitting = false }
    }}>
      <div class="field">
        <label class="label" for="email">Email</label>
        <input id="email" name="email" type="email" required autocomplete="email" />
      </div>
      <div class="field">
        <label class="label" for="password">Password</label>
        <input id="password" name="password" type="password" required autocomplete="current-password" />
      </div>
      <button type="submit" class="btn btn-primary submit-btn" disabled={submitting}>
        {submitting ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  </div>
</div>

<style>
  .login-page {
    min-height: 100vh; display: flex; align-items: center;
    justify-content: center; padding: 24px;
    background: radial-gradient(ellipse 50% 60% at 50% 50%, rgba(255,77,0,0.06) 0%, transparent 70%);
  }

  .login-card {
    width: 100%; max-width: 400px;
    background: var(--color-surface); border: 1px solid var(--color-border);
    border-radius: var(--radius-lg); padding: 40px;
  }

  .login-header { margin-bottom: 28px; }
  .logo { font-size: var(--text-xl); font-weight: 800; letter-spacing: -0.02em; margin-bottom: 4px; }
  .logo span { color: var(--color-accent); }
  .login-header p { color: var(--color-text-muted); font-size: var(--text-sm); }

  .submit-btn { width: 100%; margin-top: 8px; }
</style>
