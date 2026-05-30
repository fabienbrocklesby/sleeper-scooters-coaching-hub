<script lang="ts">
  import type { PageData } from './$types'
  import type { Booking } from '$lib/api.js'
  import { reveal } from '$lib/actions/reveal.js'

  let { data }: { data: PageData } = $props()

  let filter = $state('all')

  const now = new Date()
  const weekFromNow = new Date(now.getTime() + 7 * 86400000)

  const upcoming = $derived(
    data.bookings.filter((b: Booking) =>
      (b.status === 'confirmed' || b.status === 'pending_payment') &&
      b.lessonDate != null &&
      new Date(b.lessonDate) >= now
    )
  )

  const thisWeek = $derived(
    data.bookings.filter((b: Booking) =>
      (b.status === 'confirmed' || b.status === 'pending_payment') &&
      b.lessonDate != null &&
      new Date(b.lessonDate) >= now &&
      new Date(b.lessonDate) <= weekFromNow
    )
  )

  const pendingPayment = $derived(
    data.bookings.filter((b: Booking) => b.status === 'pending_payment')
  )

  const filtered = $derived(
    filter === 'all'
      ? data.bookings
      : data.bookings.filter((b: Booking) => b.status === filter)
  )

  function formatDate(booking: Booking): string {
    const dateStr = booking.lessonDate ?? null
    const timeStr = booking.startTime ?? null
    if (!dateStr) return ''
    const d = new Date(dateStr)
    const formatted = d.toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' })
    return timeStr ? `${formatted} · ${timeStr.slice(0, 5)}` : formatted
  }

  function sessionLabel(booking: Booking): string {
    if (booking.bookingType === 'group') return 'Group session'
    if (booking.bookingType === 'friend_group') return 'Friend group'
    return 'Private session'
  }
</script>

<svelte:head><title>My Bookings — Sleeper Coaching</title></svelte:head>

<div class="page-header">
  <h1>Bookings</h1>
  <p>Your upcoming and recent sessions.</p>
</div>

<div class="stat-row">
  <div class="stat-card" use:reveal={{ delay: 0 }}>
    <div class="stat-label">Upcoming</div>
    <div class="stat-value">{upcoming.length}</div>
  </div>
  <div class="stat-card" use:reveal={{ delay: 80 }}>
    <div class="stat-label">This week</div>
    <div class="stat-value">{thisWeek.length}</div>
  </div>
  <div class="stat-card {pendingPayment.length > 0 ? 'stat-accent' : ''}" use:reveal={{ delay: 160 }}>
    <div class="stat-label">Pending payment</div>
    <div class="stat-value">{pendingPayment.length}</div>
  </div>
</div>

<div class="toolbar">
  <div class="field" style="margin-bottom:0; max-width: 200px;">
    <select bind:value={filter}>
      <option value="all">All bookings</option>
      <option value="pending_payment">Pending payment</option>
      <option value="confirmed">Confirmed</option>
      <option value="cancelled">Cancelled</option>
    </select>
  </div>
  <span class="count">{filtered.length} booking{filtered.length !== 1 ? 's' : ''}</span>
</div>

{#if filtered.length > 0}
  <div class="booking-list">
    {#each filtered as booking, i (booking.id)}
      <div class="booking-card" use:reveal={{ delay: Math.min(i * 50, 300), threshold: 0.05 }}>
        <div>
          <div class="booking-name">
            {booking.childName}
            {#if booking.childAge != null}
              <span style="font-weight:400; color:var(--color-text-muted);">({booking.childAge})</span>
            {/if}
            <span style="font-weight:400; color:var(--color-text-muted); font-size:var(--text-xs); margin-left:6px;">{sessionLabel(booking)}</span>
          </div>
          <div class="booking-meta">
            {formatDate(booking)}{booking.parentName ? ` · ${booking.parentName}` : ''}{booking.shopifyOrderNumber ? ` · #${booking.shopifyOrderNumber}` : ''}
          </div>
          {#if booking.notes}
            <div class="booking-meta" style="margin-top:2px; font-style:italic;">{booking.notes}</div>
          {/if}
        </div>
        <span class="booking-status {booking.status}">{booking.status.replace('_', ' ')}</span>
      </div>
    {/each}
  </div>
{:else}
  <div class="empty-state">
    <p>No bookings found.</p>
  </div>
{/if}

<style>
  .toolbar {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 16px;
  }
  .count {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }
  .empty-state {
    padding: 48px 24px;
    text-align: center;
    color: var(--color-text-muted);
    border: 1px dashed var(--color-border);
    border-radius: var(--radius-lg);
  }
</style>
