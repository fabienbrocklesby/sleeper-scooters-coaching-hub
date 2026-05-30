<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import type { FriendGroupRequest, FriendGroupSignup } from '$lib/api.js'
  import { api } from '$lib/api.js'
  import { enhance } from '$app/forms'
  import Modal from '$lib/components/Modal.svelte'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  let selected = $state<FriendGroupRequest | null>(null)
  let signups = $state<FriendGroupSignup[]>([])
  let signupsLoading = $state(false)

  async function open(req: FriendGroupRequest) {
    selected = req
    signups = []
    signupsLoading = true
    try {
      signups = await api.getFriendGroupSignups(req.id)
    } catch {
      signups = []
    } finally {
      signupsLoading = false
    }
  }

  function close() { selected = null; signups = []; signupsLoading = false }

  function formatDate(dateStr: string): string {
    const d = new Date(dateStr + 'T12:00:00')
    return d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' })
  }
</script>

<svelte:head><title>Crew Requests — Sleeper Coaching</title></svelte:head>

<div class="page-header">
  <h1>Crew Requests</h1>
  <p>Friend group session requests. Click a row to see who's signed up.</p>
</div>

{#if form?.error}
  <div class="alert alert-error" style="margin-bottom: 16px;">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success" style="margin-bottom: 16px;">
    {form.success === 'approved' ? 'Request approved — group lesson created.' : 'Request rejected.'}
  </div>
{/if}

<div class="table-wrap">
  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Time</th>
        <th>Location</th>
        <th>Signups</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      {#each data.requests as req (req.id)}
        <tr
          class="clickable-row"
          class:pending={req.status === 'pending'}
          onclick={() => open(req)}
          tabindex="0"
          onkeydown={(e) => e.key === 'Enter' && open(req)}
        >
          <td style="white-space: nowrap;">{formatDate(req.preferredDate)}</td>
          <td>{req.preferredTime.slice(0, 5)}</td>
          <td>{req.skateparkName ?? req.city}</td>
          <td>
            <span class="signup-pill" class:ready={req.signupCount >= req.minParticipants}>
              {req.signupCount} / {req.minParticipants} min
            </span>
          </td>
          <td>
            <span class="status-badge status-{req.status}">{req.status}</span>
          </td>
        </tr>
      {:else}
        <tr>
          <td colspan="5" style="text-align:center; color: var(--color-text-muted);">No requests yet.</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<!-- Detail modal -->
<Modal open={!!selected} onclose={close} title="Crew Request">
  {#if selected}
    <div class="modal-detail">

      <div class="detail-grid">
        <div class="detail-block">
          <div class="detail-label">Date</div>
          <div class="detail-value">{formatDate(selected.preferredDate)}</div>
        </div>
        <div class="detail-block">
          <div class="detail-label">Time</div>
          <div class="detail-value">{selected.preferredTime.slice(0, 5)}</div>
        </div>
        <div class="detail-block">
          <div class="detail-label">Location</div>
          <div class="detail-value">{selected.skateparkName ?? selected.city}</div>
        </div>
        <div class="detail-block">
          <div class="detail-label">Signups</div>
          <div class="detail-value">{selected.signupCount} of {selected.minParticipants} minimum</div>
          {#if selected.signupCount >= selected.minParticipants}
            <div class="ready-note">Ready to approve</div>
          {/if}
        </div>
      </div>

      <!-- Signup list -->
      <div class="attendees-section">
        <div class="attendees-header">
          <span class="detail-label">Who's signed up</span>
          <span class="attendee-count">{signupsLoading ? '…' : signups.length} people</span>
        </div>
        {#if signupsLoading}
          <p class="loading-note">Loading...</p>
        {:else if signups.length === 0}
          <p class="no-attendees">No signups yet.</p>
        {:else}
          <div class="attendee-list">
            {#each signups as s (s.id)}
              <div class="attendee-card">
                <div>
                  <div class="attendee-child">{s.childName}{s.childAge != null ? ` (${s.childAge})` : ''}</div>
                  {#if s.parentName !== s.childName}
                    <div class="attendee-parent">Guardian: {s.parentName} · <a href="mailto:{s.parentEmail}" class="attendee-email">{s.parentEmail}</a></div>
                  {:else}
                    <div class="attendee-parent"><a href="mailto:{s.parentEmail}" class="attendee-email">{s.parentEmail}</a></div>
                  {/if}
                  {#if s.notes}
                    <div class="attendee-notes">{s.notes}</div>
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>

      <!-- Actions -->
      {#if selected.status === 'pending'}
        <div class="modal-actions">
          <div class="action-row">
            <form method="POST" action="?/approve" use:enhance onsubmit={close}>
              <input type="hidden" name="id" value={selected.id} />
              <button type="submit" class="btn btn-primary">Approve session</button>
            </form>
            <form method="POST" action="?/reject" use:enhance onsubmit={close}>
              <input type="hidden" name="id" value={selected.id} />
              <button type="submit" class="btn btn-ghost reject-btn">Reject</button>
            </form>
          </div>
        </div>
      {:else if selected.status === 'approved'}
        <div class="modal-actions">
          <a href="/coach/lessons" class="btn btn-ghost" onclick={close}>View created lesson →</a>
        </div>
      {/if}

    </div>
  {/if}
</Modal>

<style>
  .clickable-row {
    cursor: pointer;
    transition: background-color var(--dur-fast) ease;
    outline: none;
  }

  .clickable-row:hover td {
    background: var(--color-surface-2);
  }

  .clickable-row.pending td {
    border-left: 0;
  }

  .clickable-row.pending:hover td:first-child {
    box-shadow: inset 3px 0 0 var(--color-accent);
  }

  .clickable-row:focus-visible td:first-child {
    box-shadow: inset 3px 0 0 var(--color-accent);
  }

  .signup-pill {
    display: inline-block;
    padding: 2px 10px;
    border-radius: 999px;
    font-size: var(--text-xs);
    font-weight: 600;
    background: var(--color-surface-2);
    border: 1px solid var(--color-border);
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .signup-pill.ready {
    background: rgba(34, 197, 94, 0.1);
    border-color: rgba(34, 197, 94, 0.3);
    color: var(--color-success);
  }

  .status-badge {
    font-size: var(--text-sm);
    font-weight: 500;
    text-transform: capitalize;
  }

  .status-badge.status-pending { color: var(--color-text-muted); }
  .status-badge.status-approved { color: var(--color-success); font-weight: 600; }
  .status-badge.status-rejected { color: var(--color-danger); }

  /* Modal */
  .modal-detail { display: flex; flex-direction: column; gap: 20px; }

  .detail-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px 24px;
  }

  .detail-block { display: flex; flex-direction: column; gap: 2px; }

  .detail-label {
    font-size: var(--text-xs);
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--color-text-dim);
    margin-bottom: 2px;
  }

  .detail-value { font-size: var(--text-sm); color: var(--color-text); }

  .ready-note {
    font-size: var(--text-xs);
    color: var(--color-success);
    font-weight: 600;
    margin-top: 2px;
  }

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

  .loading-note, .no-attendees {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    text-align: center;
    padding: 20px;
  }

  .attendee-list { display: flex; flex-direction: column; gap: 8px; }

  .attendee-card {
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

  .modal-actions {
    border-top: 1px solid var(--color-border);
    padding-top: 16px;
  }

  .action-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .reject-btn { color: var(--color-danger); border-color: rgba(239,68,68,0.3); }
  .reject-btn:hover { background: rgba(239,68,68,0.08); border-color: var(--color-danger); }
</style>
