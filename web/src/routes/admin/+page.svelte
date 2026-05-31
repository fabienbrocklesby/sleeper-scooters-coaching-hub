<script lang="ts">
  import type { PageData } from './$types'
  import type { Booking } from '$lib/api.js'
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import ExpandableCard from '$lib/components/ExpandableCard.svelte'

  let { data }: { data: PageData } = $props()

  let filter = $state('all')

  const filtered = $derived(
    filter === 'all'
      ? data.bookings
      : data.bookings.filter((b: Booking) => b.status === filter)
  )

  function fmtDate(b: Booking): string {
    if (!b.lessonDate) return ''
    const d = new Date(b.lessonDate)
    const date = d.toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' })
    return b.startTime ? `${date} · ${b.startTime.slice(0, 5)}` : date
  }

  function statusClass(status: string) {
    if (status === 'confirmed') return 'confirmed'
    if (status === 'pending_payment') return 'pending_payment'
    return 'cancelled'
  }
</script>

<svelte:head><title>Bookings | Sleeper Coaching Admin</title></svelte:head>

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

{#if filtered.length === 0}
  <div class="empty-state">No bookings found.</div>
{:else}
  <div class="card-list">
    {#each filtered as booking, i (booking.id)}
      <div in:fly={{ y: 8, duration: 260, delay: Math.min(i * 30, 200), easing: cubicOut }}>
        <ExpandableCard>
          {#snippet summary()}
            <div class="item-row">
              <div class="item-main">
                <span class="item-name">{booking.childName}{booking.childAge != null ? ` (${booking.childAge})` : ''}</span>
                <span class="item-meta">{booking.coachName ?? 'Unknown coach'} · {booking.bookingType.replace('_', ' ')}</span>
              </div>
              <div class="item-right">
                <span class="item-date">{fmtDate(booking)}</span>
                <span class="status-badge {statusClass(booking.status)}">{booking.status.replace('_', ' ')}</span>
              </div>
            </div>
          {/snippet}
          {#snippet detail()}
            <div class="detail-grid">
              {#if booking.lessonDate}
                <div class="detail-section">
                  <div class="detail-label">Date</div>
                  <div class="detail-value">{fmtDate(booking)}</div>
                </div>
              {/if}
              <div class="detail-section">
                <div class="detail-label">Coach</div>
                <div class="detail-value">{booking.coachName ?? '—'}</div>
              </div>
              {#if booking.skateparkName}
                <div class="detail-section">
                  <div class="detail-label">Location</div>
                  <div class="detail-value">{booking.skateparkName}</div>
                </div>
              {/if}
              <div class="detail-section">
                <div class="detail-label">Parent</div>
                <div class="detail-value">{booking.parentName}</div>
                <div class="detail-value secondary">{booking.parentEmail}</div>
              </div>
              <div class="detail-section">
                <div class="detail-label">Child</div>
                <div class="detail-value">{booking.childName}{booking.childAge != null ? `, age ${booking.childAge}` : ''}</div>
              </div>
              {#if booking.shopifyOrderNumber}
                <div class="detail-section">
                  <div class="detail-label">Order</div>
                  <div class="detail-value">#{booking.shopifyOrderNumber}</div>
                </div>
              {/if}
              {#if booking.notes}
                <div class="detail-section full-width">
                  <div class="detail-label">Notes</div>
                  <div class="detail-value">{booking.notes}</div>
                </div>
              {/if}
            </div>
          {/snippet}
        </ExpandableCard>
      </div>
    {/each}
  </div>
{/if}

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

  .card-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .item-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    min-width: 0;
  }

  .item-main {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .item-name {
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text);
  }

  .item-meta {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .item-right {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .item-date {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .status-badge {
    font-size: var(--text-xs);
    font-weight: 700;
    padding: 3px 8px;
    border-radius: var(--radius-sm);
    white-space: nowrap;
    text-transform: capitalize;
  }

  .status-badge.confirmed { background: rgba(34,197,94,0.1); color: var(--color-success); }
  .status-badge.pending_payment { background: rgba(251,191,36,0.1); color: var(--color-warning); }
  .status-badge.cancelled { background: rgba(239,68,68,0.1); color: var(--color-danger); }

  .detail-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px 24px;
  }

  .detail-section { display: flex; flex-direction: column; gap: 2px; }
  .detail-section.full-width { grid-column: 1 / -1; }

  .detail-label {
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-text-dim);
    margin-bottom: 2px;
  }

  .detail-value { font-size: var(--text-sm); color: var(--color-text); }
  .detail-value.secondary { color: var(--color-text-muted); font-size: var(--text-xs); }

  .empty-state {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    padding: 40px 24px;
    text-align: center;
    border: 1px dashed var(--color-border);
    border-radius: var(--radius);
  }

  @media (max-width: 600px) {
    .detail-grid { grid-template-columns: 1fr; }
    .item-date { display: none; }
  }
</style>
