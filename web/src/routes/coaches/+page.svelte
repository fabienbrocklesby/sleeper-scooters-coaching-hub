<script lang="ts">
  import type { PageData } from './$types'
  import NZMap from '$lib/components/NZMap.svelte'
  import CoachCard from '$lib/components/CoachCard.svelte'
  import PublicNav from '$lib/components/PublicNav.svelte'
  import type { Coach } from '$lib/api.js'
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'

  let { data }: { data: PageData } = $props()

  let allCoaches: Coach[] = $derived(data.coaches ?? [])

  let filterResult = $state<Coach[] | null>(null)
  let filterActive = $derived(filterResult !== null)
  let displayCoaches = $derived(filterResult ?? allCoaches)

  function handleFilter(coaches: Coach[] | null) {
    filterResult = coaches
    if (coaches !== null) {
      document.getElementById('coaches-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }
</script>

<svelte:head>
  <title>Find a coach — Sleeper Coaching</title>
  <meta name="description" content="Browse sponsored Sleeper riders coaching near you. Book a private or group session." />
</svelte:head>

<PublicNav />

<div class="coaches-page">

  <div class="page-hero">
    <h1>Find a coach near you</h1>
    <p>Click anywhere on the map to see coaches in that area</p>
  </div>

  <div class="map-wrap">
    <NZMap coaches={allCoaches} onFilter={handleFilter} />
  </div>

  <div class="coaches-section" id="coaches-grid">
    <div class="coaches-head">
      {#if filterActive}
        <h2>
          {displayCoaches.length}
          {displayCoaches.length === 1 ? 'coach' : 'coaches'} near your selection
        </h2>
        <button class="clear-btn" onclick={() => { filterResult = null }}>Clear filter</button>
      {:else}
        <h2>All coaches</h2>
      {/if}
    </div>

    {#if displayCoaches.length > 0}
      {#key filterResult}
        <div class="coaches-grid">
          {#each displayCoaches as coach, i}
            <div
              in:fly={{ y: 16, duration: 380, delay: Math.min(i * 65, 340), easing: cubicOut }}
              class="coach-reveal-wrap"
            >
              <CoachCard {coach} />
            </div>
          {/each}
        </div>
      {/key}
    {:else if filterActive}
      <div class="empty-state">
        <p>No coaches in this area yet.</p>
        <p>Try clicking a different spot, or clear your selection to see everyone.</p>
      </div>
    {:else}
      <div class="empty-state">
        <p>No coaches available yet — check back soon.</p>
      </div>
    {/if}
  </div>

</div>

<style>
  .coaches-page {
    min-height: 100vh;
    padding-top: 64px;
  }

  .page-hero {
    padding: 60px 24px 32px;
    max-width: 1100px;
    margin: 0 auto;
  }

  .page-hero h1 {
    font-size: var(--text-2xl);
    font-weight: 800;
    letter-spacing: -0.03em;
    margin-bottom: 8px;
  }

  .page-hero p {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .map-wrap {
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 24px;
  }

  .coaches-section {
    max-width: 1100px;
    margin: 0 auto;
    padding: 40px 24px 100px;
  }

  .coaches-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 28px;
  }

  .coaches-head h2 {
    font-size: var(--text-xl);
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .clear-btn {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    cursor: pointer;
    background: none;
    transition: color 0.15s;
  }

  .clear-btn:hover {
    color: var(--color-text);
  }

  .coaches-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 24px;
  }

  .coach-reveal-wrap {
    min-width: 0;
  }

  .empty-state {
    padding: 64px 24px;
    text-align: center;
    color: var(--color-text-muted);
    border: 1px dashed var(--color-border);
    border-radius: var(--radius-lg);
  }

  .empty-state p + p {
    margin-top: 8px;
    font-size: var(--text-sm);
    color: var(--color-text-dim);
  }

  @media (max-width: 700px) {
    .coaches-grid { grid-template-columns: 1fr 1fr; }
  }

  @media (max-width: 480px) {
    .coaches-grid { grid-template-columns: 1fr; }
  }
</style>
