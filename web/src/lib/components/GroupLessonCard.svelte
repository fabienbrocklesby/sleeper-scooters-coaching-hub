<script lang="ts">
  import type { GroupLesson } from '$lib/api.js'

  interface Props {
    lesson: GroupLesson
    onJoin?: (lesson: GroupLesson) => void
  }

  let { lesson, onJoin }: Props = $props()

  const spotsLeft = $derived(lesson.maxParticipants - (lesson.confirmedCount ?? 0))
  const isFull = $derived(lesson.status === 'full' || spotsLeft <= 0)
  const priceDisplay = `$${(lesson.priceNzd / 100).toFixed(0)}`

  function formatDate(dateStr: string): string {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
  }
</script>

<div class="lesson-card" class:is-full={isFull}>
  <div class="lesson-header">
    <div>
      <div class="lesson-title">{lesson.title}</div>
      <div class="lesson-meta">{formatDate(lesson.startsAt)}</div>
    </div>
    <div class="lesson-price">{priceDisplay}</div>
  </div>

  {#if lesson.description}
    <p class="lesson-desc">{lesson.description}</p>
  {/if}

  <div class="lesson-footer">
    <div class="lesson-details">
      <span class="detail">📍 {lesson.locationName}</span>
      {#if !isFull}
        <span class="detail spots">{spotsLeft} spot{spotsLeft === 1 ? '' : 's'} left</span>
      {:else}
        <span class="detail full">Full</span>
      {/if}
    </div>
    {#if onJoin && !isFull}
      <button class="btn btn-primary join-btn" onclick={() => onJoin(lesson)}>
        Join session
      </button>
    {:else if isFull}
      <span class="full-badge">Full</span>
    {/if}
  </div>
</div>

<style>
  .lesson-card {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    transition: border-color 0.15s;
  }

  .lesson-card:not(.is-full):hover { border-color: var(--color-accent); }
  .lesson-card.is-full { opacity: 0.5; }

  .lesson-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
  .lesson-title { font-weight: 700; font-size: var(--text-base); }
  .lesson-meta { color: var(--color-text-muted); font-size: var(--text-sm); margin-top: 2px; }
  .lesson-price { font-size: var(--text-xl); font-weight: 800; flex-shrink: 0; }
  .lesson-desc { font-size: var(--text-sm); color: var(--color-text-muted); }

  .lesson-footer { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .lesson-details { display: flex; gap: 16px; flex-wrap: wrap; }
  .detail { font-size: var(--text-sm); color: var(--color-text-muted); }
  .spots { color: var(--color-success); font-weight: 600; }
  .full { color: var(--color-danger); font-weight: 600; }

  .join-btn { padding: 8px 20px; font-size: var(--text-sm); }
  .full-badge { font-size: var(--text-sm); color: var(--color-danger); font-weight: 600; }
</style>
