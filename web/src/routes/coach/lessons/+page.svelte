<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import type { GroupLesson } from '$lib/api.js'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  function formatDateTime(startsAt: string): string {
    const d = new Date(startsAt)
    return d.toLocaleDateString('en-NZ', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    }) + ', ' + d.toLocaleTimeString('en-NZ', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).toLowerCase()
  }

  function formatPrice(priceNzd: number): string {
    return '$' + (priceNzd / 100).toFixed(2)
  }
</script>

<svelte:head><title>Group Lessons — Sleeper Coaching</title></svelte:head>

<div class="page-header">
  <div class="header-row">
    <div>
      <h1>Group Lessons</h1>
      <p>Your scheduled group sessions.</p>
    </div>
    <a href="/coach/lessons/new" class="btn btn-primary">New lesson</a>
  </div>
</div>

{#if form?.error}
  <div class="alert alert-error" style="margin-bottom: 24px;">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success" style="margin-bottom: 24px;">Lesson cancelled.</div>
{/if}

<div class="table-wrap">
  <table>
    <thead>
      <tr>
        <th>Title</th>
        <th>Location</th>
        <th>Date / Time</th>
        <th>Spots</th>
        <th>Price</th>
        <th>Status</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {#each data.lessons as lesson (lesson.id)}
        <tr>
          <td>
            <div style="font-weight: 600;">{lesson.title}</div>
            {#if lesson.description}
              <div style="font-size: var(--text-xs); color: var(--color-text-muted); max-width: 200px;">
                {lesson.description}
              </div>
            {/if}
          </td>
          <td>
            <div>{lesson.locationName}</div>
            <div style="font-size: var(--text-xs); color: var(--color-text-muted);">{lesson.city}</div>
          </td>
          <td style="white-space: nowrap;">{formatDateTime(lesson.startsAt)}</td>
          <td>{lesson.confirmedCount ?? 0} / {lesson.maxParticipants}</td>
          <td>{formatPrice(lesson.priceNzd)}</td>
          <td><span class="status-{lesson.status}">{lesson.status}</span></td>
          <td>
            {#if lesson.status !== 'cancelled'}
              <form method="POST" action="?/cancel" use:enhance>
                <input type="hidden" name="id" value={lesson.id} />
                <button
                  class="btn btn-ghost cancel-btn"
                  type="submit"
                  onclick={(e) => {
                    if (!confirm(`Cancel "${lesson.title}"? This cannot be undone.`)) {
                      e.preventDefault()
                    }
                  }}
                >
                  Cancel
                </button>
              </form>
            {:else}
              <span style="color: var(--color-text-dim); font-size: var(--text-xs);">Cancelled</span>
            {/if}
          </td>
        </tr>
      {:else}
        <tr>
          <td colspan="7" style="text-align:center; color: var(--color-text-muted);">
            No group lessons yet. <a href="/coach/lessons/new" style="color: var(--color-accent);">Create one</a>.
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .header-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }

  .cancel-btn {
    padding: 6px 14px;
    font-size: var(--text-xs);
  }
</style>
