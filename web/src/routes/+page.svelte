<script lang="ts">
  import type { PageData } from './$types'
  import NZMap from '$lib/components/NZMap.svelte'
  import CoachCard from '$lib/components/CoachCard.svelte'
  import type { Coach } from '$lib/api.js'

  let { data }: { data: PageData } = $props()

  let allCoaches: Coach[] = $derived(data.coaches ?? [])

  // null = no filter active; Coach[] = result from map click
  let filterResult = $state<Coach[] | null>(null)

  let filterActive = $derived(filterResult !== null)
  let displayCoaches = $derived(filterResult ?? allCoaches)

  function handleFilter(coaches: Coach[] | null) {
    filterResult = coaches
  }
</script>

<svelte:head>
  <title>Sleeper Coaching — Find a scooter coach near you</title>
  <meta name="description" content="Book a scooter coaching lesson with a sponsored Sleeper rider near you." />
</svelte:head>

<div class="page">

  <!-- Hero -->
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-badge">Sleeper Scooters</div>
      <h1>Find your kid<br />a scooter coach</h1>
      <p class="hero-sub">
        Book a private or group lesson with a sponsored Sleeper rider near you.
        Real coaching, real progression.
      </p>
      <a href="#find" class="btn btn-primary hero-cta">Find a coach</a>
      <div class="trust-strip">
        <span>Private lessons</span>
        <span class="dot">·</span>
        <span>Group sessions</span>
        <span class="dot">·</span>
        <span>All skill levels</span>
      </div>
    </div>
  </section>

  <!-- Map -->
  <section class="map-section" id="find">
    <div class="container">
      <div class="section-head">
        <h2>Find a coach near you</h2>
        <p>Click anywhere on the map to see coaches in that area</p>
      </div>
      <NZMap coaches={allCoaches} onFilter={handleFilter} />
    </div>
  </section>

  <!-- Coaches -->
  <section class="coaches-section">
    <div class="container">
      <div class="coaches-head">
        {#if filterActive}
          <h2>
            {displayCoaches.length}
            {displayCoaches.length === 1 ? 'coach' : 'coaches'} near your selection
          </h2>
        {:else}
          <h2>All coaches</h2>
        {/if}
      </div>

      {#if displayCoaches.length > 0}
        <div class="coaches-grid">
          {#each displayCoaches as coach (coach.id)}
            <CoachCard {coach} />
          {/each}
        </div>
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
  </section>

</div>

<style>
  .page {
    min-height: 100vh;
  }

  /* ---- Hero ---- */
  .hero {
    min-height: 88vh;
    display: flex;
    align-items: center;
    background:
      radial-gradient(ellipse 70% 60% at 65% 40%, rgba(255, 77, 0, 0.11) 0%, transparent 65%),
      radial-gradient(ellipse 40% 40% at 25% 75%, rgba(255, 77, 0, 0.05) 0%, transparent 60%),
      var(--color-bg);
    border-bottom: 1px solid var(--color-border);
  }

  .hero-inner {
    max-width: 720px;
    margin: 0 auto;
    padding: 80px 24px;
    text-align: center;
  }

  .hero-badge {
    display: inline-flex;
    align-items: center;
    padding: 5px 16px;
    border: 1px solid var(--color-border);
    border-radius: 999px;
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-text-muted);
    margin-bottom: 32px;
  }

  .hero h1 {
    font-size: clamp(3rem, 9vw, 5.5rem);
    font-weight: 800;
    line-height: 1.0;
    letter-spacing: -0.04em;
    margin-bottom: 24px;
    color: var(--color-text);
  }

  .hero-sub {
    font-size: var(--text-lg);
    color: var(--color-text-muted);
    max-width: 500px;
    margin: 0 auto 40px;
    line-height: 1.7;
  }

  .hero-cta {
    font-size: var(--text-base);
    padding: 16px 40px;
  }

  .trust-strip {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 32px;
    font-size: var(--text-sm);
    color: var(--color-text-dim);
  }

  .dot {
    color: var(--color-border);
  }

  /* ---- Shared ---- */
  .container {
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 24px;
  }

  /* ---- Map section ---- */
  .map-section {
    padding: 80px 0 48px;
  }

  .section-head {
    margin-bottom: 24px;
  }

  .section-head h2 {
    font-size: var(--text-2xl);
    font-weight: 700;
    letter-spacing: -0.03em;
    margin-bottom: 6px;
  }

  .section-head p {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  /* ---- Coaches section ---- */
  .coaches-section {
    padding: 48px 0 100px;
  }

  .coaches-head {
    margin-bottom: 28px;
  }

  .coaches-head h2 {
    font-size: var(--text-xl);
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .coaches-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 24px;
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
    .coaches-grid {
      grid-template-columns: 1fr 1fr;
    }
  }

  @media (max-width: 480px) {
    .coaches-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
