<script lang="ts">
  import '../app.css'
  import Footer from '$lib/components/Footer.svelte'
  import { page } from '$app/stores'

  let { children } = $props()

  const isDashboard = $derived(
    $page.url.pathname.startsWith('/admin') ||
    $page.url.pathname.startsWith('/coach') ||
    $page.url.pathname === '/login'
  )
</script>

{@render children()}
{#if !isDashboard}
  <Footer />
{/if}
