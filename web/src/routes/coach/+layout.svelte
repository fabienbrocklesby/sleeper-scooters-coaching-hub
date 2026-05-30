<script lang="ts">
	import type { Snippet } from 'svelte'
	import { page } from '$app/stores'
	import { api } from '$lib/api.js'
	import { fade } from 'svelte/transition'

	let { children }: { children: Snippet } = $props()

	async function logout() {
		await api.logout()
		window.location.href = '/login'
	}

	const path = $derived($page.url.pathname)
</script>

<div class="dash-wrapper">
	<!-- Desktop top nav -->
	<header class="dash-topnav">
		<a href="/coach" class="dash-topnav-logo">
			<img src="/logo_light.svg" alt="Sleeper Scooters" class="dash-topnav-logo-img" />
		</a>
		<nav class="dash-topnav-links">
			<a href="/coach" class:active={path === '/coach'}>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					width="15"
					height="15"
					><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line
						x1="16"
						y1="2"
						x2="16"
						y2="6"
					/><line x1="8" y1="2" x2="8" y2="6" /><line
						x1="3"
						y1="10"
						x2="21"
						y2="10"
					/></svg
				>
				Bookings
			</a>
			<a href="/coach/availability" class:active={path.startsWith('/coach/availability')}>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					width="15"
					height="15"
					><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg
				>
				Availability
			</a>
			<a href="/coach/lessons" class:active={path.startsWith('/coach/lessons')}>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					width="15"
					height="15"
					><line x1="8" y1="6" x2="21" y2="6" /><line
						x1="8"
						y1="12"
						x2="21"
						y2="12"
					/><line x1="8" y1="18" x2="21" y2="18" /><line
						x1="3"
						y1="6"
						x2="3.01"
						y2="6"
					/><line x1="3" y1="12" x2="3.01" y2="12" /><line
						x1="3"
						y1="18"
						x2="3.01"
						y2="18"
					/></svg
				>
				Sessions
			</a>
			<a href="/coach/requests" class:active={path.startsWith('/coach/requests')}>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					width="15"
					height="15"
					><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle
						cx="9"
						cy="7"
						r="4"
					/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg
				>
				Requests
			</a>
			<a href="/coach/profile" class:active={path.startsWith('/coach/profile')}>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					width="15"
					height="15"
					><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle
						cx="12"
						cy="7"
						r="4"
					/></svg
				>
				Profile
			</a>
		</nav>
		<div class="dash-topnav-actions">
			<button
				class="btn btn-ghost"
				style="font-size: var(--text-xs); padding: 6px 14px;"
				onclick={logout}>Sign out</button
			>
		</div>
	</header>

	<main class="dash-main">
		{#key path}
			<div in:fade={{ duration: 180 }}>
				{@render children()}
			</div>
		{/key}
	</main>

	<!-- Mobile bottom tabs -->
	<nav class="dash-bottom-tabs">
		<a href="/coach" class="dash-tab" class:active={path === '/coach'}>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line
					x1="16"
					y1="2"
					x2="16"
					y2="6"
				/><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg
			>
			Bookings
		</a>
		<a
			href="/coach/availability"
			class="dash-tab"
			class:active={path.startsWith('/coach/availability')}
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg
			>
			Availability
		</a>
		<a href="/coach/lessons" class="dash-tab" class:active={path.startsWith('/coach/lessons')}>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line
					x1="8"
					y1="18"
					x2="21"
					y2="18"
				/><line x1="3" y1="6" x2="3.01" y2="6" /><line
					x1="3"
					y1="12"
					x2="3.01"
					y2="12"
				/><line x1="3" y1="18" x2="3.01" y2="18" /></svg
			>
			Sessions
		</a>
		<a
			href="/coach/requests"
			class="dash-tab"
			class:active={path.startsWith('/coach/requests')}
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle
					cx="9"
					cy="7"
					r="4"
				/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg
			>
			Requests
		</a>
		<a href="/coach/profile" class="dash-tab" class:active={path.startsWith('/coach/profile')}>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle
					cx="12"
					cy="7"
					r="4"
				/></svg
			>
			Profile
		</a>
	</nav>
</div>
