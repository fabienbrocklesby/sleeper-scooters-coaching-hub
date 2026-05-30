<script lang="ts">
	import { onMount } from 'svelte'

	let scrolled = $state(false)

	onMount(() => {
		const handler = () => {
			scrolled = window.scrollY > 40
		}
		window.addEventListener('scroll', handler, { passive: true })
		return () => window.removeEventListener('scroll', handler)
	})
</script>

<header class="public-nav" class:scrolled>
	<a href="/" class="nav-logo">
		<img src="/logo_light.svg" alt="Sleeper Scooters" class="nav-logo-img" />
	</a>
	<a href="/coaches" class="btn btn-ghost nav-cta">Find a coach</a>
</header>

<style>
	.public-nav {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 9999;
		isolation: isolate;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 32px;
		height: 64px;
		background: transparent;
		transition:
			background 0.2s,
			border-color 0.2s,
			backdrop-filter 0.2s;
		border-bottom: 1px solid transparent;
	}

	.public-nav.scrolled {
		background: var(--color-surface);
		border-bottom-color: var(--color-border);
	}

	.nav-logo {
		display: flex;
		align-items: center;
		transition:
			opacity var(--dur-fast) ease,
			transform 150ms var(--ease-standard);
	}

	.nav-logo:hover {
		opacity: 0.72;
	}

	.nav-logo:active {
		transform: scale(0.94);
		opacity: 0.9;
		transition-duration: 80ms;
	}

	.nav-logo-img {
		height: 20px;
		width: auto;
		display: block;
	}

	.nav-cta {
		font-size: var(--text-sm);
		padding: 8px 20px;
	}

	@media (max-width: 480px) {
		.public-nav {
			padding: 0 16px;
		}
	}
</style>
