<script lang="ts">
	import { onMount } from 'svelte'
	import { page } from '$app/stores'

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
	<nav class="nav-links" aria-label="Main navigation">
		<a href="/about" class="nav-link" class:active={$page.url.pathname === '/about'}>About</a>
		<a href="https://sleeperscooters.co.nz" target="_blank" rel="noopener" class="nav-link nav-link-external">
			Decks
			<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="ext-icon">
				<path d="M4.5 2H2a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V7.5"/>
				<path d="M7.5 1.5H10.5V4.5"/>
				<path d="M10.5 1.5 5.5 6.5"/>
			</svg>
		</a>
	</nav>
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
		gap: 8px;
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
		background: rgba(10, 10, 10, 0.92);
		border-bottom-color: var(--color-border);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
	}

	.nav-logo {
		display: flex;
		align-items: center;
		transition:
			opacity var(--dur-fast) ease,
			transform 150ms var(--ease-standard);
		flex-shrink: 0;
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

	.nav-links {
		display: flex;
		align-items: center;
		gap: 4px;
		margin-left: 16px;
		flex: 1;
	}

	.nav-link {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		padding: 6px 12px;
		border-radius: var(--radius-sm);
		font-size: var(--text-sm);
		font-weight: 500;
		color: var(--color-text-muted);
		transition:
			color var(--dur-fast) ease,
			background-color var(--dur-fast) ease;
	}

	.nav-link:hover {
		color: var(--color-text);
		background: rgba(255, 255, 255, 0.06);
	}

	.nav-link.active {
		color: var(--color-text);
	}

	.ext-icon {
		width: 10px;
		height: 10px;
		opacity: 0.5;
	}

	.nav-cta {
		font-size: var(--text-sm);
		padding: 8px 20px;
		margin-left: auto;
		flex-shrink: 0;
	}

	@media (max-width: 600px) {
		.public-nav {
			padding: 0 16px;
		}

		.nav-links {
			display: none;
		}
	}
</style>
