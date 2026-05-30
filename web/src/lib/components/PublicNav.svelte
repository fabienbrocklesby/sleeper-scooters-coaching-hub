<script lang="ts">
  import { onMount } from 'svelte'

  let scrolled = $state(false)

  onMount(() => {
    const handler = () => { scrolled = window.scrollY > 40 }
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  })
</script>

<header class="public-nav" class:scrolled>
  <a href="/" class="nav-logo">
    <img src="/logo_dark.svg" alt="Sleeper Scooters" class="nav-logo-img" />
  </a>
  <a href="/coaches" class="btn btn-ghost nav-cta">Find a coach</a>
</header>

<style>
  .public-nav {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 32px;
    height: 64px;
    background: transparent;
    transition: background 0.2s, border-color 0.2s;
    border-bottom: 1px solid transparent;
  }

  .public-nav.scrolled {
    background: var(--color-surface);
    border-bottom-color: var(--color-border);
  }

  .nav-logo {
    display: flex;
    align-items: center;
  }

  .nav-logo-img {
    height: 28px;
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
