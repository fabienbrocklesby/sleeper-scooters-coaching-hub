<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { LayoutData } from './$types'
  import { page } from '$app/stores'
  import { api } from '$lib/api.js'

  let { data, children }: { data: LayoutData; children: Snippet } = $props()

  async function logout() {
    await api.logout()
    window.location.href = '/login'
  }
</script>

<div class="dash-layout">
  <aside class="dash-sidebar">
    <div class="logo">Sleeper <span>Coaching</span></div>
    <nav class="dash-nav">
      <a href="/admin" class:active={$page.url.pathname === '/admin'}>Bookings</a>
      <a href="/admin/coaches" class:active={$page.url.pathname.startsWith('/admin/coaches')}>Coaches</a>
      <a href="/admin/lessons" class:active={$page.url.pathname.startsWith('/admin/lessons')}>Group Lessons</a>
      <a href="/admin/skateparks" class:active={$page.url.pathname.startsWith('/admin/skateparks')}>Skateparks</a>
    </nav>
    <button class="btn btn-ghost logout-btn" onclick={logout}>Sign out</button>
  </aside>
  <main class="dash-main">
    {@render children()}
  </main>
</div>

<style>
  .logout-btn {
    position: absolute;
    bottom: 24px;
    left: 24px;
    right: 24px;
    font-size: var(--text-sm);
  }
</style>
