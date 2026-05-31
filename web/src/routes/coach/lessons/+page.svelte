<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import type { GroupLesson, Booking } from '$lib/api.js'
  import { enhance } from '$app/forms'
  import Modal from '$lib/components/Modal.svelte'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  let selected = $state<GroupLesson | null>(null)

  const attendees = $derived(
    selected
      ? (data.bookings as Booking[]).filter((b) => b.groupLessonId === selected!.id)
      : []
  )

  function open(lesson: GroupLesson) { selected = lesson }
  function close() { selected = null }

  function formatDateTime(startsAt: string): string {
    const d = new Date(startsAt)
    return d.toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' }) +
      ', ' + d.toLocaleTimeString('en-NZ', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase()
  }

  function formatPrice(priceNzd: number): string {
    return '$' + (priceNzd / 100).toFixed(0)
  }
</script>

<svelte:head><title>Sessions | Sleeper Coaching</title></svelte:head>

<div class="page-header">
  <div class="header-row">
    <div>
      <h1>Group Sessions</h1>
      <p>Your scheduled group sessions. Click a row to see details.</p>
    </div>
    <a href="/coach/lessons/new" class="btn btn-primary">New session</a>
  </div>
</div>

{#if form?.error}
  <div class="alert alert-error" style="margin-bottom: 24px;">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success" style="margin-bottom: 24px;">Session cancelled.</div>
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
      </tr>
    </thead>
    <tbody>
      {#each data.lessons as lesson (lesson.id)}
        <tr class="clickable-row" onclick={() => open(lesson)} tabindex="0" onkeydown={(e) => e.key === 'Enter' && open(lesson)}>
          <td>
            <div style="font-weight: 600;">{lesson.title}</div>
          </td>
          <td>{lesson.locationName}</td>
          <td style="white-space: nowrap;">{formatDateTime(lesson.startsAt)}</td>
          <td>{lesson.confirmedCount ?? 0} / {lesson.maxParticipants}</td>
          <td>{formatPrice(lesson.priceNzd)}</td>
          <td><span class="badge-{lesson.status}">{lesson.status}</span></td>
        </tr>
      {:else}
        <tr>
          <td colspan="6" style="text-align:center; color: var(--color-text-muted);">
            No sessions yet. <a href="/coach/lessons/new" style="color: var(--color-accent);">Create one</a>.
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<!-- Detail modal -->
<Modal open={!!selected} onclose={close} title={selected?.title ?? ''}>
  {#if selected}
    <div class="modal-detail">

      <div class="detail-grid">
        <div class="detail-block">
          <div class="detail-label">Date & time</div>
          <div class="detail-value">{formatDateTime(selected.startsAt)}</div>
        </div>
        <div class="detail-block">
          <div class="detail-label">Location</div>
          <div class="detail-value">{selected.locationName}</div>
          <div class="detail-sub">{selected.city}</div>
        </div>
        <div class="detail-block">
          <div class="detail-label">Price</div>
          <div class="detail-value">{formatPrice(selected.priceNzd)} per person</div>
        </div>
        <div class="detail-block">
          <div class="detail-label">Capacity</div>
          <div class="detail-value">{selected.confirmedCount ?? 0} of {selected.maxParticipants} spots filled</div>
        </div>
      </div>

      {#if selected.description}
        <div class="detail-block full">
          <div class="detail-label">Description</div>
          <div class="detail-value">{selected.description}</div>
        </div>
      {/if}

      <div class="attendees-section">
        <div class="attendees-header">
          <span class="detail-label">Attendees</span>
          <span class="attendee-count">{attendees.length} booked</span>
        </div>
        {#if attendees.length === 0}
          <p class="no-attendees">No bookings yet.</p>
        {:else}
          <div class="attendee-list">
            {#each attendees as b (b.id)}
              <div class="attendee-card">
                <div class="attendee-left">
                  <div class="attendee-child">{b.childName}{b.childAge != null ? ` (${b.childAge})` : ''}</div>
                  {#if b.parentName !== b.childName}
                    <div class="attendee-parent">Guardian: {b.parentName} · <a href="mailto:{b.parentEmail}" class="attendee-email">{b.parentEmail}</a></div>
                  {:else}
                    <div class="attendee-parent"><a href="mailto:{b.parentEmail}" class="attendee-email">{b.parentEmail}</a></div>
                  {/if}
                  {#if b.notes}
                    <div class="attendee-notes">{b.notes}</div>
                  {/if}
                </div>
                <span class="status-pill status-{b.status}">{b.status.replace('_', ' ')}</span>
              </div>
            {/each}
          </div>
        {/if}
      </div>

      {#if selected.status !== 'cancelled'}
        <div class="modal-actions">
          <form method="POST" action="?/cancel" use:enhance onsubmit={close}>
            <input type="hidden" name="id" value={selected.id} />
            <button
              type="submit"
              class="btn btn-ghost cancel-btn"
              onclick={(e) => {
                if (!confirm(`Cancel "${selected?.title}"? This cannot be undone.`)) e.preventDefault()
              }}
            >
              Cancel session
            </button>
          </form>
        </div>
      {/if}

    </div>
  {/if}
</Modal>

<style>
  .header-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }

  .clickable-row {
    cursor: pointer;
    transition: background-color var(--dur-fast) ease;
    outline: none;
  }

  .clickable-row:hover td {
    background: var(--color-surface-2);
  }

  .clickable-row:focus-visible td {
    outline: 2px solid var(--color-accent);
    outline-offset: -2px;
  }

  .badge-open, .badge-active { color: var(--color-success); font-size: var(--text-sm); font-weight: 600; }
  .badge-full { color: var(--color-warning); font-size: var(--text-sm); font-weight: 600; }
  .badge-cancelled { color: var(--color-danger); font-size: var(--text-sm); }

  /* Modal content */
  .modal-detail { display: flex; flex-direction: column; gap: 20px; }

  .detail-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px 24px;
  }

  .detail-block { display: flex; flex-direction: column; gap: 2px; }
  .detail-block.full { grid-column: 1 / -1; }

  .detail-label {
    font-size: var(--text-xs);
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--color-text-dim);
    margin-bottom: 2px;
  }

  .detail-value { font-size: var(--text-sm); color: var(--color-text); }
  .detail-sub { font-size: var(--text-xs); color: var(--color-text-muted); }

  .attendees-section {
    border-top: 1px solid var(--color-border);
    padding-top: 16px;
  }

  .attendees-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  .attendee-count {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    background: var(--color-surface-2);
    padding: 2px 10px;
    border-radius: 999px;
    border: 1px solid var(--color-border);
  }

  .no-attendees {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    text-align: center;
    padding: 20px;
  }

  .attendee-list { display: flex; flex-direction: column; gap: 8px; }

  .attendee-card {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px;
    background: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
  }

  .attendee-child { font-size: var(--text-sm); font-weight: 600; color: var(--color-text); margin-bottom: 2px; }
  .attendee-parent { font-size: var(--text-xs); color: var(--color-text-muted); }
  .attendee-email { color: var(--color-accent); transition: opacity var(--dur-fast) ease; }
  .attendee-email:hover { opacity: 0.75; }
  .attendee-notes { font-size: var(--text-xs); color: var(--color-text-muted); font-style: italic; margin-top: 4px; }

  .status-pill {
    font-size: var(--text-xs);
    font-weight: 700;
    padding: 3px 8px;
    border-radius: var(--radius-sm);
    flex-shrink: 0;
    text-transform: capitalize;
  }
  .status-pill.status-confirmed { background: rgba(34,197,94,0.1); color: var(--color-success); }
  .status-pill.status-pending_payment { background: rgba(251,191,36,0.1); color: var(--color-warning); }
  .status-pill.status-cancelled { background: rgba(239,68,68,0.1); color: var(--color-danger); }

  .modal-actions {
    border-top: 1px solid var(--color-border);
    padding-top: 16px;
  }

  .cancel-btn { font-size: var(--text-sm); color: var(--color-danger); border-color: rgba(239,68,68,0.3); }
  .cancel-btn:hover { background: rgba(239,68,68,0.08); border-color: var(--color-danger); }
</style>
