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
      <a href="/coach" class:active={$page.url.pathname === '/coach'}>My Bookings</a>
      <a href="/coach/availability" class:active={$page.url.pathname.startsWith('/coach/availability')}>Availability</a>
      <a href="/coach/lessons" class:active={$page.url.pathname.startsWith('/coach/lessons')}>Group Lessons</a>
      <a href="/coach/parks" class:active={$page.url.pathname.startsWith('/coach/parks')}>My Parks</a>
      <a href="/coach/requests" class:active={$page.url.pathname.startsWith('/coach/requests')}>Friend Requests</a>
      <a href="/coach/profile" class:active={$page.url.pathname.startsWith('/coach/profile')}>Profile</a>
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
  /* position:relative removed — would override the sticky in app.css */
</style>
