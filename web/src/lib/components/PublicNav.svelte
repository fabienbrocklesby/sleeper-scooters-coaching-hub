<script lang="ts">
	import { onMount } from 'svelte'
	import { page } from '$app/stores'
	import { fly } from 'svelte/transition'

	let scrolled = $state(false)
	let menuOpen = $state(false)

	onMount(() => {
		const handler = () => {
			scrolled = window.scrollY > 40
		}
		window.addEventListener('scroll', handler, { passive: true })
		return () => window.removeEventListener('scroll', handler)
	})

	function closeMenu() {
		menuOpen = false
	}
</script>

<header class="public-nav" class:scrolled class:menu-open={menuOpen}>
	<a href="/" class="nav-logo" onclick={closeMenu}>
		<img src="/logo_light.svg" alt="Sleeper Scooters" class="nav-logo-img" />
	</a>

	<nav class="nav-links" aria-label="Main navigation">
		<a href="/about" class="nav-link" class:active={$page.url.pathname === '/about'}>About</a>
		<a href="https://sleeperscooters.co.nz" target="_blank" rel="noopener" class="nav-link nav-link-external">
			Sleeper
			<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="ext-icon">
				<path d="M4.5 2H2a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V7.5"/>
				<path d="M7.5 1.5H10.5V4.5"/>
				<path d="M10.5 1.5 5.5 6.5"/>
			</svg>
		</a>
	</nav>

	<a href="/coaches" class="nav-cta" onclick={closeMenu}>Find a coach</a>

	<button
		class="hamburger"
		onclick={() => (menuOpen = !menuOpen)}
		aria-label={menuOpen ? 'Close menu' : 'Open menu'}
		aria-expanded={menuOpen}
	>
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="ham-icon" class:ham-open={menuOpen}>
			<line class="ham-l1" x1="3" y1="12" x2="21" y2="12"/>
			<line class="ham-l2" x1="3" y1="12" x2="21" y2="12"/>
			<line class="ham-l3" x1="3" y1="12" x2="21" y2="12"/>
		</svg>
	</button>
</header>

{#if menuOpen}
	<div
		class="mobile-menu"
		role="dialog"
		aria-modal="true"
		aria-label="Navigation menu"
		transition:fly={{ y: -10, duration: 200, opacity: 0 }}
	>
		<nav class="mobile-nav" aria-label="Mobile navigation">
			<a href="/coaches" class="mobile-link mobile-link-primary" onclick={closeMenu}>
				Find a coach
			</a>
			<a href="/about" class="mobile-link" class:active={$page.url.pathname === '/about'} onclick={closeMenu}>
				About
			</a>
			<a href="https://sleeperscooters.co.nz" target="_blank" rel="noopener" class="mobile-link" onclick={closeMenu}>
				Sleeper Scooters
				<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="mobile-ext-icon">
					<path d="M4.5 2H2a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V7.5"/>
					<path d="M7.5 1.5H10.5V4.5"/>
					<path d="M10.5 1.5 5.5 6.5"/>
				</svg>
			</a>
			<a href="https://sleeperscooters.co.nz/collections/decks" target="_blank" rel="noopener" class="mobile-link mobile-link-dim" onclick={closeMenu}>
				Shop decks
			</a>
			<a href="https://sleeperscooters.co.nz/collections/all" target="_blank" rel="noopener" class="mobile-link mobile-link-dim" onclick={closeMenu}>
				All products
			</a>
		</nav>
	</div>
{/if}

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
		padding: 0 28px;
		height: 64px;
		background: transparent;
		transition:
			background 250ms ease,
			border-color 250ms ease,
			backdrop-filter 250ms ease;
		border-bottom: 1px solid transparent;
	}

	.public-nav.scrolled {
		background: rgba(10, 10, 10, 0.92);
		border-bottom-color: var(--color-border);
		backdrop-filter: blur(16px);
		-webkit-backdrop-filter: blur(16px);
	}

	.public-nav.menu-open {
		background: var(--color-bg);
		border-bottom-color: var(--color-border);
		backdrop-filter: none;
		-webkit-backdrop-filter: none;
	}

	/* Logo */
	.nav-logo {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		transition:
			opacity var(--dur-fast) ease,
			transform 150ms var(--ease-standard);
	}

	@media (hover: hover) {
		.nav-logo:hover { opacity: 0.7; }
	}
	.nav-logo:active { transform: scale(0.93); transition-duration: 80ms; }

	.nav-logo-img {
		height: 20px;
		width: auto;
		display: block;
	}

	/* Desktop nav links */
	.nav-links {
		display: flex;
		align-items: center;
		gap: 2px;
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
		color: rgba(255, 255, 255, 0.65);
		transition:
			color var(--dur-fast) ease,
			background-color var(--dur-fast) ease;
	}

	@media (hover: hover) {
		.nav-link:hover {
			color: rgba(255, 255, 255, 0.95);
			background: rgba(255, 255, 255, 0.07);
		}

		.scrolled .nav-link:hover {
			color: var(--color-text);
			background: var(--color-surface-2);
		}
	}

	.nav-link.active {
		color: rgba(255, 255, 255, 0.95);
	}

	.scrolled .nav-link {
		color: var(--color-text-muted);
	}

	.scrolled .nav-link.active {
		color: var(--color-text);
	}

	.ext-icon {
		width: 10px;
		height: 10px;
		opacity: 0.45;
		transition: opacity var(--dur-fast) ease;
	}

	@media (hover: hover) {
		.nav-link:hover .ext-icon { opacity: 0.7; }
	}

	/* CTA button */
	.nav-cta {
		font-size: var(--text-sm);
		font-weight: 600;
		padding: 8px 20px;
		border-radius: var(--radius-sm);
		border: 1px solid rgba(255, 255, 255, 0.28);
		color: rgba(255, 255, 255, 0.88);
		background: transparent;
		cursor: pointer;
		text-decoration: none;
		flex-shrink: 0;
		margin-left: auto;
		transition:
			border-color var(--dur-fast) ease,
			background-color var(--dur-fast) ease,
			color var(--dur-fast) ease,
			transform 120ms ease;
	}

	@media (hover: hover) {
		.nav-cta:hover {
			border-color: rgba(255, 255, 255, 0.5);
			background: rgba(255, 255, 255, 0.09);
			color: #fff;
		}

		.scrolled .nav-cta:hover {
			border-color: var(--color-text-muted);
			color: var(--color-text);
			background: var(--color-surface-2);
		}
	}

	.nav-cta:active {
		transform: scale(0.95);
		transition-duration: 80ms;
	}

	.scrolled .nav-cta {
		border-color: var(--color-border);
		color: var(--color-text-muted);
	}

	/* Hamburger */
	.hamburger {
		display: none;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border-radius: var(--radius-sm);
		color: rgba(255, 255, 255, 0.85);
		background: transparent;
		border: none;
		cursor: pointer;
		flex-shrink: 0;
		transition:
			background-color var(--dur-fast) ease,
			color var(--dur-fast) ease;
	}

	@media (hover: hover) {
		.hamburger:hover {
			background: rgba(255, 255, 255, 0.08);
			color: #fff;
		}

		.scrolled .hamburger:hover {
			color: var(--color-text);
			background: var(--color-surface-2);
		}
	}

	.hamburger:active {
		background: rgba(255, 255, 255, 0.14);
		transform: scale(0.92);
	}

	.scrolled .hamburger {
		color: var(--color-text-muted);
	}

	.ham-icon {
		width: 20px;
		height: 20px;
		overflow: visible;
	}

	/* All ham lines start at y=12 (SVG center). Offset them in closed state.
	   transform-box:fill-box + transform-origin:center makes all three
	   rotate around the same point (12,12), so the X is always symmetric. */
	.ham-l1,
	.ham-l2,
	.ham-l3 {
		transform-box: fill-box;
		transform-origin: center;
		transition:
			transform 260ms cubic-bezier(0.4, 0, 0.2, 1),
			opacity 200ms ease;
	}

	/* Closed: spread lines to hamburger positions */
	.ham-l1 { transform: translateY(-6px); }
	.ham-l3 { transform: translateY(6px); }

	/* Open: all lines at y=12, rotate into X */
	.ham-open .ham-l1 { transform: rotate(45deg); }
	.ham-open .ham-l2 { opacity: 0; transform: scaleX(0); }
	.ham-open .ham-l3 { transform: rotate(-45deg); }

	/* Mobile menu overlay */
	.mobile-menu {
		position: fixed;
		inset: 64px 0 0;
		z-index: 9998;
		background: var(--color-bg);
		border-top: 1px solid var(--color-border);
		display: flex;
		flex-direction: column;
		padding: 40px 28px 48px;
		overflow-y: auto;
	}

	.mobile-nav {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.mobile-link {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 1.6rem;
		font-weight: 800;
		letter-spacing: -0.03em;
		color: var(--color-text-muted);
		padding: 12px 0;
		text-decoration: none;
		border-bottom: 1px solid var(--color-border);
		transition:
			color var(--dur-fast) ease,
			transform 180ms cubic-bezier(0.4, 0, 0.2, 1);
	}

	.mobile-link:last-child {
		border-bottom: none;
	}

	@media (hover: hover) {
		.mobile-link:hover {
			color: var(--color-text);
			transform: translateX(6px);
		}

		.mobile-link-dim:hover {
			color: var(--color-text-muted);
		}
	}

	.mobile-link:active {
		color: var(--color-text);
		transform: translateX(3px) scale(0.98);
		transition-duration: 80ms;
	}

	.mobile-link-primary {
		color: var(--color-text);
		font-size: 1.9rem;
	}

	.mobile-link-dim {
		font-size: 1.1rem;
		font-weight: 600;
		color: var(--color-text-dim);
	}

	.mobile-link.active {
		color: var(--color-accent);
	}

	.mobile-ext-icon {
		width: 14px;
		height: 14px;
		opacity: 0.4;
		flex-shrink: 0;
	}

	/* Responsive: show hamburger on mobile, hide desktop links + cta */
	@media (max-width: 640px) {
		.public-nav {
			padding: 0 16px;
		}

		.nav-links {
			display: none;
		}

		.nav-cta {
			display: none;
		}

		.hamburger {
			display: flex;
			margin-left: auto;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.mobile-menu {
			transition: none !important;
		}
		.ham-l1, .ham-l2, .ham-l3 {
			transition: none;
		}
	}
</style>
