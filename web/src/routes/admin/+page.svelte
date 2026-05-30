<script lang="ts">
  import type { PageData } from './$types'
  import type { Booking } from '$lib/api.js'

  let { data }: { data: PageData } = $props()

  let filter = $state('all')

  let filtered = $derived(
    filter === 'all'
      ? data.bookings
      : data.bookings.filter((b: Booking) => b.status === filter)
  )

  function formatDate(booking: Booking): string {
    const dateStr = booking.lessonDate ?? null
    const timeStr = booking.startTime ?? null
    if (!dateStr) return '—'
    const d = new Date(dateStr)
    const formatted = d.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })
    return timeStr ? `${formatted}, ${timeStr.slice(0, 5)}` : formatted
  }
</script>

<svelte:head><title>Bookings — Sleeper Coaching Admin</title></svelte:head>

<div class="page-header">
  <h1>Bookings</h1>
  <p>All bookings across private and group sessions.</p>
</div>

<div class="toolbar">
  <div class="field" style="margin-bottom:0; max-width: 200px;">
    <select bind:value={filter}>
      <option value="all">All statuses</option>
      <option value="pending_payment">Pending payment</option>
      <option value="confirmed">Confirmed</option>
      <option value="cancelled">Cancelled</option>
    </select>
  </div>
  <span class="count">{filtered.length} booking{filtered.length !== 1 ? 's' : ''}</span>
</div>

<div class="table-wrap">
  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Coach</th>
        <th>Type</th>
        <th>Parent</th>
        <th>Child</th>
        <th>Park</th>
        <th>Status</th>
        <th>Order #</th>
      </tr>
    </thead>
    <tbody>
      {#each filtered as booking (booking.id)}
        <tr>
          <td>{formatDate(booking)}</td>
          <td>{booking.coachName ?? '—'}</td>
          <td>{booking.bookingType}</td>
          <td>
            <div>{booking.parentName}</div>
            <div style="color: var(--color-text-muted); font-size: var(--text-xs)">{booking.parentEmail}</div>
          </td>
          <td>
            {booking.childName}
            {#if booking.childAge !== null}
              <span style="color: var(--color-text-muted)">({booking.childAge})</span>
            {/if}
          </td>
          <td>{booking.skateparkName ?? '—'}</td>
          <td><span class="status-{booking.status}">{booking.status.replace('_', ' ')}</span></td>
          <td>{booking.shopifyOrderNumber ?? '—'}</td>
        </tr>
      {:else}
        <tr>
          <td colspan="8" style="text-align:center; color: var(--color-text-muted);">No bookings found.</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .toolbar {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;
  }
  .count {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }
</style>
