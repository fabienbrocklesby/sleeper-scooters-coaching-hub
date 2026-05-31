<script lang="ts">
  import type { PageData } from './$types'
  import type { GroupLesson } from '$lib/api.js'

  let { data }: { data: PageData } = $props()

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

<svelte:head><title>Group Lessons | Sleeper Coaching Admin</title></svelte:head>

<div class="page-header">
  <h1>Group Lessons</h1>
  <p>All scheduled group sessions across coaches.</p>
</div>

<div class="table-wrap">
  <table>
    <thead>
      <tr>
        <th>Title</th>
        <th>Coach</th>
        <th>City</th>
        <th>Date / Time</th>
        <th>Spots</th>
        <th>Price</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      {#each data.lessons as lesson (lesson.id)}
        <tr>
          <td>
            <div style="font-weight: 600;">{lesson.title}</div>
            {#if lesson.locationName}
              <div style="font-size: var(--text-xs); color: var(--color-text-muted);">{lesson.locationName}</div>
            {/if}
          </td>
          <td>{lesson.coachName ?? '—'}</td>
          <td>{lesson.city}</td>
          <td style="white-space: nowrap;">{formatDateTime(lesson.startsAt)}</td>
          <td>{lesson.confirmedCount ?? 0} / {lesson.maxParticipants}</td>
          <td>{formatPrice(lesson.priceNzd)}</td>
          <td><span class="status-{lesson.status}">{lesson.status}</span></td>
        </tr>
      {:else}
        <tr>
          <td colspan="7" style="text-align:center; color: var(--color-text-muted);">No group lessons found.</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
