<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import type { Booking, GroupLesson, FriendGroupRequest, FriendGroupSignup } from '$lib/api.js'
  import { api } from '$lib/api.js'
  import { enhance } from '$app/forms'
  import { fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import ExpandableCard from '$lib/components/ExpandableCard.svelte'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  const now = new Date()
  const weekFromNow = new Date(now.getTime() + 7 * 86400000)

  // Stats — from bookings only
  const upcoming = $derived(
    data.bookings.filter((b: Booking) =>
      (b.status === 'confirmed' || b.status === 'pending_payment') &&
      b.lessonDate != null && new Date(b.lessonDate) >= now
    )
  )
  const thisWeek = $derived(
    data.bookings.filter((b: Booking) =>
      (b.status === 'confirmed' || b.status === 'pending_payment') &&
      b.lessonDate != null &&
      new Date(b.lessonDate) >= now && new Date(b.lessonDate) <= weekFromNow
    )
  )
  const pendingRequests = $derived(
    data.requests.filter((r: FriendGroupRequest) => r.status === 'pending')
  )

  // Sort bookings upcoming first, exclude cancelled
  const sortedBookings = $derived(
    [...data.bookings]
      .filter((b: Booking) => b.status !== 'cancelled')
      .sort((a, b) => {
        if (!a.lessonDate) return 1
        if (!b.lessonDate) return -1
        return new Date(a.lessonDate).getTime() - new Date(b.lessonDate).getTime()
      })
  )

  // Sort lessons by date, exclude cancelled
  const sortedLessons = $derived(
    [...data.lessons]
      .filter((l: GroupLesson) => l.status !== 'cancelled')
      .sort((a, b) =>
        new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
      )
  )

  // Sort requests: pending first, exclude rejected
  const sortedRequests = $derived(
    [...data.requests]
      .filter((r: FriendGroupRequest) => r.status !== 'rejected')
      .sort((a, b) => {
        if (a.status === 'pending' && b.status !== 'pending') return -1
        if (b.status === 'pending' && a.status !== 'pending') return 1
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
  )

  // Lazy-loaded signups per request
  let signupsMap = $state(new Map<string, FriendGroupSignup[]>())
  let signupsLoading = $state(new Set<string>())

  async function loadSignups(requestId: string) {
    if (signupsMap.has(requestId) || signupsLoading.has(requestId)) return
    signupsLoading.add(requestId)
    signupsLoading = new Set(signupsLoading)
    try {
      const sups = await api.getFriendGroupSignups(requestId)
      signupsMap.set(requestId, sups)
      signupsMap = new Map(signupsMap)
    } catch {
      signupsMap.set(requestId, [])
      signupsMap = new Map(signupsMap)
    } finally {
      signupsLoading.delete(requestId)
      signupsLoading = new Set(signupsLoading)
    }
  }

  function fmtDate(dateStr: string | null, timeStr?: string | null): string {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    const date = d.toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' })
    return timeStr ? `${date} · ${timeStr.slice(0, 5)}` : date
  }

  function fmtDateTime(iso: string): string {
    const d = new Date(iso)
    return d.toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' }) +
      ' · ' + d.toLocaleTimeString('en-NZ', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase()
  }

  function sessionLabel(b: Booking): string {
    if (b.bookingType === 'group') return 'Group session'
    if (b.bookingType === 'friend_group') return 'Friend group'
    return 'Private'
  }

  function statusClass(status: string): string {
    if (status === 'confirmed') return 'confirmed'
    if (status === 'pending_payment') return 'pending_payment'
    if (status === 'pending') return 'pending'
    if (status === 'approved') return 'confirmed'
    if (status === 'rejected') return 'cancelled'
    return 'cancelled'
  }

  function lessonAttendees(lesson: GroupLesson): Booking[] {
    return data.bookings.filter((b: Booking) => b.groupLessonId === lesson.id)
  }
</script>

<svelte:head><title>Bookings | Sleeper Coaching</title></svelte:head>

<div class="page-header">
  <h1>Bookings</h1>
  <p>Everything you have coming up.</p>
</div>

{#if form?.error}
  <div class="alert alert-error" style="margin-bottom:16px;">{form.error}</div>
{/if}

<!-- Stat row -->
<div class="stat-row">
  <div class="stat-card" in:fly={{ y: 10, duration: 300, delay: 0, easing: cubicOut }}>
    <div class="stat-label">Upcoming</div>
    <div class="stat-value">{upcoming.length}</div>
  </div>
  <div class="stat-card" in:fly={{ y: 10, duration: 300, delay: 70, easing: cubicOut }}>
    <div class="stat-label">This week</div>
    <div class="stat-value">{thisWeek.length}</div>
  </div>
  <div class="stat-card {pendingRequests.length > 0 ? 'stat-accent' : ''}" in:fly={{ y: 10, duration: 300, delay: 140, easing: cubicOut }}>
    <div class="stat-label">Pending requests</div>
    <div class="stat-value">{pendingRequests.length}</div>
  </div>
</div>

<!-- Sessions -->
<section class="overview-section">
  <div class="section-label">Sessions</div>
  {#if sortedBookings.length === 0}
    <div class="empty-state">No bookings yet.</div>
  {:else}
    <div class="card-list">
      {#each sortedBookings as booking, i (booking.id)}
        <div in:fly={{ y: 10, duration: 280, delay: Math.min(i * 40, 240), easing: cubicOut }}>
          <ExpandableCard>
            {#snippet summary()}
              <div class="item-row">
                <div class="item-main">
                  <span class="item-name">{booking.childName}{booking.childAge != null ? ` (${booking.childAge})` : ''}</span>
                  <span class="item-type">{sessionLabel(booking)}</span>
                </div>
                <div class="item-right">
                  {#if fmtDate(booking.lessonDate, booking.startTime)}
                    <span class="item-date">{fmtDate(booking.lessonDate, booking.startTime)}</span>
                  {/if}
                  <span class="booking-status {statusClass(booking.status)}">{booking.status.replace('_', ' ')}</span>
                </div>
              </div>
            {/snippet}
            {#snippet detail()}
              <div class="detail-grid">
                {#if booking.lessonDate}
                  <div class="detail-section">
                    <div class="detail-label">Date</div>
                    <div class="detail-value">{fmtDate(booking.lessonDate, booking.startTime)}</div>
                  </div>
                {/if}
                {#if booking.skateparkName}
                  <div class="detail-section">
                    <div class="detail-label">Location</div>
                    <div class="detail-value">{booking.skateparkName}</div>
                  </div>
                {/if}
                <div class="detail-section">
                  <div class="detail-label">Attendee</div>
                  <div class="detail-value">{booking.childName}{booking.childAge != null ? `, age ${booking.childAge}` : ''}</div>
                  {#if booking.parentName === booking.childName}
                    <div class="detail-value secondary">{booking.parentEmail}</div>
                  {/if}
                </div>
                {#if booking.parentName !== booking.childName}
                  <div class="detail-section">
                    <div class="detail-label">Guardian</div>
                    <div class="detail-value">{booking.parentName}</div>
                    <div class="detail-value secondary">{booking.parentEmail}</div>
                    {#if booking.parentPhone}
                      <div class="detail-value secondary">{booking.parentPhone}</div>
                    {/if}
                  </div>
                {/if}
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
</section>

<!-- Group sessions -->
<section class="overview-section">
  <div class="section-label">Group sessions</div>
  {#if sortedLessons.length === 0}
    <div class="empty-state">No group sessions scheduled. <a href="/coach/lessons/new" class="empty-link">Create one →</a></div>
  {:else}
    <div class="card-list">
      {#each sortedLessons as lesson, i (lesson.id)}
        {@const attendees = lessonAttendees(lesson)}
        <div in:fly={{ y: 10, duration: 280, delay: Math.min(i * 40, 240), easing: cubicOut }}>
          <ExpandableCard>
            {#snippet summary()}
              <div class="item-row">
                <div class="item-main">
                  <span class="item-name">{lesson.title}</span>
                  <span class="item-type">{lesson.locationName}</span>
                </div>
                <div class="item-right">
                  <span class="item-date">{fmtDateTime(lesson.startsAt)}</span>
                  <span class="spots-badge">{attendees.length}/{lesson.maxParticipants} spots</span>
                </div>
              </div>
            {/snippet}
            {#snippet detail()}
              <div class="detail-grid">
                <div class="detail-section">
                  <div class="detail-label">Location</div>
                  <div class="detail-value">{lesson.locationName}</div>
                </div>
                <div class="detail-section">
                  <div class="detail-label">Date</div>
                  <div class="detail-value">{fmtDateTime(lesson.startsAt)}</div>
                </div>
                {#if lesson.description}
                  <div class="detail-section full-width">
                    <div class="detail-label">Description</div>
                    <div class="detail-value">{lesson.description}</div>
                  </div>
                {/if}
                <div class="detail-section full-width">
                  <div class="detail-label">Attendees ({attendees.length})</div>
                  {#if attendees.length === 0}
                    <div class="detail-value secondary">No bookings yet.</div>
                  {:else}
                    <div class="attendee-list">
                      {#each attendees as b (b.id)}
                        <div class="attendee-row">
                          <div>
                            <div class="detail-value">{b.childName}{b.childAge != null ? ` (${b.childAge})` : ''}</div>
                            {#if b.parentName !== b.childName}
                              <div class="detail-value secondary">Guardian: {b.parentName} · {b.parentEmail}</div>
                            {:else}
                              <div class="detail-value secondary">{b.parentEmail}</div>
                            {/if}
                          </div>
                          <span class="booking-status {statusClass(b.status)}">{b.status.replace('_', ' ')}</span>
                        </div>
                      {/each}
                    </div>
                  {/if}
                </div>
              </div>
            {/snippet}
          </ExpandableCard>
        </div>
      {/each}
    </div>
  {/if}
</section>

<!-- Crew requests -->
<section class="overview-section">
  <div class="section-label">Crew requests</div>
  {#if sortedRequests.length === 0}
    <div class="empty-state">No friend group requests yet.</div>
  {:else}
    <div class="card-list">
      {#each sortedRequests as req, i (req.id)}
        <div in:fly={{ y: 10, duration: 280, delay: Math.min(i * 40, 240), easing: cubicOut }}>
          <ExpandableCard
            accent={req.status === 'pending'}
            onopen={() => loadSignups(req.id)}
          >
            {#snippet summary()}
              <div class="item-row">
                <div class="item-main">
                  <span class="item-name">{req.skateparkName ?? req.city}</span>
                  <span class="item-type">{req.signupCount} of {req.minParticipants} min · {req.preferredDate}</span>
                </div>
                <div class="item-right">
                  <span class="booking-status {statusClass(req.status)}">{req.status}</span>
                  {#if req.status === 'pending'}
                    <form method="POST" action="?/approveFriendGroup" use:enhance style="display:inline;" onclick={(e) => e.stopPropagation()}>
                      <input type="hidden" name="id" value={req.id} />
                      <button type="submit" class="btn btn-primary action-btn">Approve</button>
                    </form>
                    <form method="POST" action="?/rejectFriendGroup" use:enhance style="display:inline;" onclick={(e) => e.stopPropagation()}>
                      <input type="hidden" name="id" value={req.id} />
                      <button type="submit" class="btn btn-ghost action-btn">Reject</button>
                    </form>
                  {/if}
                </div>
              </div>
            {/snippet}
            {#snippet detail()}
              <div class="detail-grid">
                <div class="detail-section">
                  <div class="detail-label">Date</div>
                  <div class="detail-value">{req.preferredDate} · {req.preferredTime}</div>
                </div>
                <div class="detail-section">
                  <div class="detail-label">Location</div>
                  <div class="detail-value">{req.skateparkName ?? req.city}</div>
                </div>
                <div class="detail-section">
                  <div class="detail-label">Signups</div>
                  <div class="detail-value">{req.signupCount} of {req.minParticipants} minimum</div>
                </div>
                <div class="detail-section full-width">
                  <div class="detail-label">Who's signed up</div>
                  {#if signupsLoading.has(req.id)}
                    <div class="detail-value secondary">Loading...</div>
                  {:else if !signupsMap.has(req.id)}
                    <div class="detail-value secondary">Expand to load.</div>
                  {:else if signupsMap.get(req.id)!.length === 0}
                    <div class="detail-value secondary">No signups yet.</div>
                  {:else}
                    <div class="attendee-list">
                      {#each signupsMap.get(req.id)! as s (s.id)}
                        <div class="attendee-row">
                          <div>
                            <div class="detail-value">{s.childName}{s.childAge != null ? ` (${s.childAge})` : ''}</div>
                            {#if s.parentName !== s.childName}
                              <div class="detail-value secondary">Guardian: {s.parentName} · {s.parentEmail}</div>
                            {:else}
                              <div class="detail-value secondary">{s.parentEmail}</div>
                            {/if}
                            {#if s.notes}
                              <div class="detail-value secondary" style="font-style:italic;">{s.notes}</div>
                            {/if}
                          </div>
                        </div>
                      {/each}
                    </div>
                  {/if}
                </div>
              </div>
            {/snippet}
          </ExpandableCard>
        </div>
      {/each}
    </div>
  {/if}
</section>

<style>
  .overview-section {
    margin-bottom: 36px;
  }

  .section-label {
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-text-dim);
    margin-bottom: 10px;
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
    min-width: 0;
    width: 100%;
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
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .item-type {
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

  .booking-status {
    font-size: var(--text-xs);
    font-weight: 700;
    padding: 3px 8px;
    border-radius: var(--radius-sm);
    white-space: nowrap;
    text-transform: capitalize;
  }

  .booking-status.confirmed {
    background: rgba(34, 197, 94, 0.1);
    color: var(--color-success);
  }

  .booking-status.pending_payment,
  .booking-status.pending {
    background: rgba(251, 191, 36, 0.1);
    color: var(--color-warning);
  }

  .booking-status.cancelled {
    background: rgba(239, 68, 68, 0.1);
    color: var(--color-danger);
  }

  .spots-badge {
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-text-muted);
    background: var(--color-surface-2);
    padding: 3px 8px;
    border-radius: var(--radius-sm);
  }

  .action-btn {
    padding: 5px 12px;
    font-size: var(--text-xs);
  }

  /* Detail panel */
  .detail-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px 24px;
  }

  .detail-section {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .detail-section.full-width {
    grid-column: 1 / -1;
  }

  .detail-label {
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-text-dim);
    margin-bottom: 2px;
  }

  .detail-value {
    font-size: var(--text-sm);
    color: var(--color-text);
  }

  .detail-value.secondary {
    color: var(--color-text-muted);
    font-size: var(--text-xs);
  }

  .attendee-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 4px;
  }

  .attendee-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 10px;
    background: var(--color-surface);
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
  }

  .empty-state {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    padding: 16px;
    text-align: center;
    border: 1px dashed var(--color-border);
    border-radius: var(--radius);
  }

  .empty-link {
    color: var(--color-accent);
    transition: opacity var(--dur-fast) ease;
  }

  .empty-link:hover {
    opacity: 0.75;
  }

  @media (max-width: 600px) {
    .detail-grid {
      grid-template-columns: 1fr;
    }

    .item-date {
      display: none;
    }
  }
</style>
