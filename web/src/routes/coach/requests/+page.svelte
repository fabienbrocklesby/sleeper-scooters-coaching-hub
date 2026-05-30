<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  function formatDate(dateStr: string): string {
    const d = new Date(dateStr + 'T12:00:00')
    return d.toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' })
  }
</script>

<svelte:head><title>Friend Group Requests — Sleeper Coaching</title></svelte:head>

<div class="page-header">
  <h1>Friend Group Requests</h1>
  <p>Parents who want to organise a private group session. Approve to auto-create a group lesson.</p>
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
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {#each data.requests as req (req.id)}
        <tr>
          <td style="white-space: nowrap;">{formatDate(req.preferredDate)}</td>
          <td>{req.preferredTime}</td>
          <td>{req.skateparkName ?? req.city}</td>
          <td>
            <span class="signup-pill" class:ready={req.signupCount >= req.minParticipants}>
              {req.signupCount} / {req.minParticipants} min
            </span>
          </td>
          <td><span class="status-{req.status}">{req.status}</span></td>
          <td class="actions-cell">
            {#if req.status === 'pending'}
              <form method="POST" action="?/approve" use:enhance style="display:inline;">
                <input type="hidden" name="id" value={req.id} />
                <button class="btn btn-primary action-btn" type="submit">Approve</button>
              </form>
              <form method="POST" action="?/reject" use:enhance style="display:inline; margin-left: 8px;">
                <input type="hidden" name="id" value={req.id} />
                <button class="btn btn-ghost action-btn" type="submit">Reject</button>
              </form>
            {:else if req.status === 'approved' && req.groupLessonId}
              <a href="/coach/lessons" class="btn btn-ghost action-btn">View lesson</a>
            {:else}
              <span style="color: var(--color-text-dim); font-size: var(--text-xs);">—</span>
            {/if}
          </td>
        </tr>
      {:else}
        <tr>
          <td colspan="6" style="text-align:center; color: var(--color-text-muted);">No requests yet.</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .signup-pill {
    display: inline-block; padding: 2px 10px; border-radius: 999px;
    font-size: var(--text-xs); font-weight: 600;
    background: var(--color-surface-2); border: 1px solid var(--color-border);
    color: var(--color-text-muted);
  }
  .signup-pill.ready { background: #dcfce7; border-color: #86efac; color: #166534; }

  .status-pending { color: var(--color-text-muted); font-size: var(--text-sm); }
  .status-approved { color: #166534; font-weight: 600; font-size: var(--text-sm); }
  .status-rejected { color: var(--color-danger); font-size: var(--text-sm); }

  .actions-cell { white-space: nowrap; }
  .action-btn { padding: 6px 14px; font-size: var(--text-xs); }
</style>
