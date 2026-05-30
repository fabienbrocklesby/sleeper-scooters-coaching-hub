<script lang="ts">
  import type { Coach } from '$lib/api.js'

  interface Props {
    coach: Coach
  }
  let { coach }: Props = $props()

  const rateDisplay = $derived(`$${(coach.privateRateNzd / 100).toFixed(0)}/hr`)
</script>

<a href="/coaches/{coach.id}" class="coach-card">
  <div class="photo-wrap">
    {#if coach.photoUrl}
      <img src={coach.photoUrl} alt={coach.name} class="photo" />
    {:else}
      <div class="photo-placeholder">
        <span>{coach.name[0]}</span>
      </div>
    {/if}
  </div>
  <div class="info">
    <div class="name">{coach.name}</div>
    <div class="city">{coach.city}</div>
    {#if coach.specialties.length > 0}
      <div class="specialties">
        {#each coach.specialties.slice(0, 3) as spec}
          <span class="pill">{spec}</span>
        {/each}
      </div>
    {/if}
    <div class="footer">
      <span class="rate">{rateDisplay}</span>
      <span class="cta">Book now →</span>
    </div>
  </div>
</a>

<style>
  .coach-card {
    display: flex;
    flex-direction: column;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    overflow: hidden;
    transition:
      transform 250ms cubic-bezier(0.4, 0, 0.2, 1),
      box-shadow 250ms cubic-bezier(0.4, 0, 0.2, 1),
      border-color 150ms ease;
    cursor: pointer;
  }

  .coach-card:hover {
    transform: translateY(-6px);
    box-shadow:
      0 12px 36px rgba(0,0,0,0.5),
      0 2px 8px rgba(0,0,0,0.3);
    border-color: var(--color-accent);
  }

  .coach-card:active {
    transform: translateY(-2px) scale(0.98);
  }

  .photo-wrap {
    aspect-ratio: 3 / 4;
    overflow: hidden;
    background: var(--color-surface-2);
    width: 100%;
  }

  .photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 500ms cubic-bezier(0.4, 0, 0.2, 1);
  }

  .coach-card:hover .photo {
    transform: scale(1.06);
  }

  .photo-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 4rem;
    font-weight: 800;
    color: var(--color-text-dim);
    background: var(--color-surface-2);
  }

  .info {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 1;
  }

  .name {
    font-size: var(--text-lg);
    font-weight: 700;
    color: var(--color-text);
  }

  .city {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .specialties {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 4px;
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: auto;
    padding-top: 12px;
    border-top: 1px solid var(--color-border);
  }

  .rate {
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--color-text);
  }

  .cta {
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text-muted);
    transition: color 0.15s;
  }

  .coach-card:hover .cta {
    color: var(--color-accent);
  }
</style>
