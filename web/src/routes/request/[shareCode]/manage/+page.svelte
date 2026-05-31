<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import { enhance } from '$app/forms'
  import { page } from '$app/state'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  let copySuccess = $state(false)

  function copyShareLink() {
    const shareUrl = page.url.href.replace('/manage' + page.url.search, '')
    navigator.clipboard.writeText(shareUrl).then(() => {
      copySuccess = true
      setTimeout(() => { copySuccess = false }, 2000)
    })
  }
</script>

<svelte:head><title>Manage Group Session — Sleeper Coaching</title></svelte:head>

<div class="manage-page">
  {#if data.error || !data.manage}
    <div class="not-found">
      <h1>Can't access this page</h1>
      <p>{data.error ?? 'Your manage link may be invalid.'}</p>
      <a href="/" class="btn btn-ghost">Browse coaches</a>
    </div>
  {:else}
    {@const req = data.manage}
    {@const d = new Date(req.preferredDate + 'T12:00:00')}
    {@const dateStr = d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
    {@const timeDisplay = req.preferredTime.slice(0, 5)}
    {@const [h] = req.preferredTime.split(':').map(Number)}
    {@const endTime = `${String(h + 1).padStart(2, '0')}:00`}

    <div class="back-nav"><a href="/request/{req.shareCode}" class="back-link">← Back to group page</a></div>

    <div class="page-header">
      <h1>Manage Group Session</h1>
      <div class="session-meta">
        <span class="coach-name">{req.coachName}</span>
        {#if req.skateparkName}
          <span class="meta-sep">·</span><span class="park-name">{req.skateparkName}</span>
        {:else}
          <span class="meta-sep">·</span><span class="park-name">{req.city}</span>
        {/if}
        <span class="meta-sep">·</span><span class="datetime">{dateStr}, {timeDisplay} – {endTime}</span>
      </div>
      <div class="status-row">
        {#if req.status === 'pending'}
          <span class="status-badge pending">Awaiting approval</span>
        {:else if req.status === 'approved'}
          <span class="status-badge approved">Approved</span>
        {:else}
          <span class="status-badge rejected">Not accepted</span>
        {/if}
        <span class="signup-count">
          {req.signups.length} signed up · {req.minParticipants} minimum
        </span>
      </div>
    </div>

    <div class="share-section card">
      <div class="card-head">
        <h2>Share link</h2>
        <p>Anyone with this link can sign up for the session.</p>
      </div>
      <div class="share-row">
        <input
          type="text"
          readonly
          value="{page.url.origin}/request/{req.shareCode}"
          class="share-input"
          onclick={(e) => (e.currentTarget as HTMLInputElement).select()}
        />
        <button class="btn btn-copy" onclick={copyShareLink}>
          {copySuccess ? 'Copied!' : 'Copy'}
        </button>
      </div>
    </div>

    <div class="signups-section card">
      <div class="card-head">
        <h2>Signed up</h2>
        <span class="count-chip">{req.signups.length} / {req.minParticipants} minimum</span>
      </div>

      {#if req.signups.length === 0}
        <p class="empty-state">No one has signed up yet. Share the link above to get people in.</p>
      {:else}
        <ul class="signup-list">
          {#each req.signups as signup}
            {@const paid = signup.bookingStatus === 'confirmed'}
            {@const awaitingPayment = signup.bookingStatus === 'pending_payment'}
            <li class="signup-row">
              <div class="signup-avatar">{signup.childName[0]}</div>
              <div class="signup-info">
                <span class="child-name">{signup.childName}{signup.childAge ? ` (age ${signup.childAge})` : ''}</span>
                <span class="parent-name">{signup.parentName}</span>
              </div>
              {#if paid}
                <span class="payment-badge paid">Paid</span>
              {:else if awaitingPayment}
                <span class="payment-badge awaiting">Awaiting payment</span>
              {/if}
            </li>
          {/each}
        </ul>

        {#if req.status === 'pending'}
          {#if req.signups.length < req.minParticipants}
            <p class="gap-note">
              {req.minParticipants - req.signups.length} more {req.minParticipants - req.signups.length === 1 ? 'person' : 'people'} needed before the coach can approve.
            </p>
          {:else}
            <p class="gap-note success">Group is big enough — the coach can now approve this session.</p>
          {/if}
        {:else if req.status === 'approved'}
          {@const paidCount = req.signups.filter(s => s.bookingStatus === 'confirmed').length}
          <p class="gap-note{paidCount === req.signups.length ? ' success' : ''}">
            {paidCount} of {req.signups.length} {req.signups.length === 1 ? 'person has' : 'people have'} paid.
          </p>
        {/if}
      {/if}
    </div>

    {#if req.status === 'pending'}
      <div class="invite-section card">
        <div class="card-head">
          <h2>Invite by email</h2>
          <p>Enter email addresses and we'll send them the share link.</p>
        </div>

        {#if form?.sent != null && form.sent > 0}
          <div class="alert alert-success">
            Sent {form.sent} invite{form.sent === 1 ? '' : 's'}.{form.skipped ? ` ${form.skipped} already invited or signed up.` : ''}
          </div>
        {/if}
        {#if form?.error}
          <div class="alert alert-error">{form.error}</div>
        {/if}
        {#if form?.sent === 0}
          <div class="alert alert-info">Those addresses have already been invited or signed up.</div>
        {/if}

        <form method="POST" action="?/invite" use:enhance class="invite-form">
          <input type="hidden" name="token" value={data.token} />
          <div class="field">
            <label class="label" for="emails">Email addresses</label>
            <textarea
              id="emails"
              name="emails"
              rows="3"
              placeholder="friend@email.com, another@email.com"
              class="invite-textarea"
            ></textarea>
            <span class="field-hint">Separate multiple addresses with commas or new lines.</span>
          </div>
          <button class="btn btn-primary" type="submit">Send invites</button>
        </form>
      </div>

      {#if req.invites.length > 0}
        <div class="invites-section card">
          <div class="card-head">
            <h2>Invites sent</h2>
          </div>
          <ul class="invite-list">
            {#each req.invites as invite}
              <li class="invite-row">
                <span class="invite-email">{invite.email}</span>
                {#if invite.joinedAt}
                  <span class="invite-badge joined">Joined</span>
                {:else}
                  <span class="invite-badge pending">Invited</span>
                {/if}
              </li>
            {/each}
          </ul>
        </div>
      {/if}
    {/if}
  {/if}
</div>

<style>
  .manage-page { max-width: 640px; margin: 0 auto; padding: 0 24px 80px; }

  .not-found { text-align: center; padding: 80px 24px; }
  .not-found h1 { font-size: var(--text-2xl); margin-bottom: 12px; }
  .not-found p { color: var(--color-text-muted); margin-bottom: 24px; }

  .back-nav { padding: 24px 0 16px; }
  .back-link { font-size: var(--text-sm); color: var(--color-text-muted); transition: color 0.15s; }
  .back-link:hover { color: var(--color-text); }

  .page-header { margin-bottom: 28px; }
  .page-header h1 { font-size: var(--text-2xl); font-weight: 800; margin-bottom: 10px; }

  .session-meta {
    display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
    font-size: var(--text-sm); color: var(--color-text-muted); margin-bottom: 14px;
  }
  .coach-name { color: var(--color-text); font-weight: 600; }
  .meta-sep { color: var(--color-border); }

  .status-row {
    display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  }
  .status-badge {
    font-size: var(--text-xs); font-weight: 600;
    padding: 4px 10px; border-radius: 999px;
  }
  .status-badge.pending { background: var(--color-surface-2); border: 1px solid var(--color-border); color: var(--color-text-muted); }
  .status-badge.approved { background: rgba(34, 197, 94, 0.12); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.2); }
  .status-badge.rejected { background: rgba(239, 68, 68, 0.12); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.2); }
  .signup-count { font-size: var(--text-sm); color: var(--color-text-muted); }

  .card {
    background: var(--color-surface); border: 1px solid var(--color-border);
    border-radius: var(--radius-lg); padding: 24px; margin-bottom: 16px;
  }
  .card-head { margin-bottom: 16px; }
  .card-head h2 { font-size: var(--text-base); font-weight: 700; margin-bottom: 4px; }
  .card-head p { font-size: var(--text-sm); color: var(--color-text-muted); }

  .share-row { display: flex; gap: 8px; align-items: stretch; }
  .share-input {
    flex: 1; font-size: var(--text-xs); color: var(--color-text-muted);
    background: var(--color-surface-2); border: 1px solid var(--color-border);
    border-radius: var(--radius-sm); padding: 8px 12px; min-width: 0;
    user-select: text; -webkit-user-select: text; cursor: text;
  }
  .btn-copy {
    background: var(--color-surface-2); border: 1px solid var(--color-border);
    color: var(--color-text); font-size: var(--text-sm); font-weight: 600;
    padding: 8px 16px; border-radius: var(--radius-sm); white-space: nowrap;
    transition: background 0.15s, border-color 0.15s; cursor: pointer;
  }
  .btn-copy:hover { background: var(--color-border); border-color: var(--color-text-dim); }

  .count-chip {
    display: inline-block; font-size: var(--text-xs); color: var(--color-text-muted);
    background: var(--color-surface-2); border: 1px solid var(--color-border);
    border-radius: 999px; padding: 2px 10px; margin-left: 8px; vertical-align: middle;
  }

  .empty-state { font-size: var(--text-sm); color: var(--color-text-muted); }

  .signup-list { list-style: none; display: flex; flex-direction: column; gap: 8px; }
  .signup-row {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 14px; background: var(--color-surface-2);
    border: 1px solid var(--color-border); border-radius: var(--radius);
  }
  .signup-avatar {
    width: 32px; height: 32px; border-radius: 50%;
    background: var(--color-accent-dim); border: 1px solid rgba(192,57,43,0.2);
    color: #e87c72; font-size: var(--text-sm); font-weight: 700;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    text-transform: uppercase;
  }
  .signup-info { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
  .child-name { font-size: var(--text-sm); font-weight: 600; color: var(--color-text); }
  .parent-name { font-size: var(--text-xs); color: var(--color-text-muted); }

  .gap-note { font-size: var(--text-sm); color: var(--color-text-muted); margin-top: 14px; }
  .gap-note.success { color: var(--color-success); }

  .payment-badge {
    font-size: var(--text-xs); font-weight: 600; padding: 2px 8px;
    border-radius: 999px; flex-shrink: 0; margin-left: auto;
  }
  .payment-badge.paid { background: rgba(34,197,94,0.12); color: #4ade80; border: 1px solid rgba(34,197,94,0.2); }
  .payment-badge.awaiting { background: rgba(251,191,36,0.12); color: #fbbf24; border: 1px solid rgba(251,191,36,0.2); }

  .invite-form { display: flex; flex-direction: column; gap: 16px; }
  .field { display: flex; flex-direction: column; gap: 6px; }
  .label { font-size: var(--text-sm); font-weight: 600; }
  .invite-textarea {
    resize: vertical; min-height: 72px;
    user-select: text; -webkit-user-select: text; cursor: text;
  }
  .field-hint { font-size: var(--text-xs); color: var(--color-text-muted); }

  .alert { padding: 12px 16px; border-radius: var(--radius-sm); font-size: var(--text-sm); margin-bottom: 14px; }
  .alert-success { background: rgba(34, 197, 94, 0.1); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.2); }
  .alert-error { background: rgba(239, 68, 68, 0.1); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.2); }
  .alert-info { background: var(--color-surface-2); color: var(--color-text-muted); border: 1px solid var(--color-border); }

  .invite-list { list-style: none; display: flex; flex-direction: column; gap: 6px; }
  .invite-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 8px 14px; background: var(--color-surface-2);
    border: 1px solid var(--color-border); border-radius: var(--radius-sm);
  }
  .invite-email { font-size: var(--text-sm); color: var(--color-text); word-break: break-all; }
  .invite-badge {
    font-size: var(--text-xs); font-weight: 600;
    padding: 2px 8px; border-radius: 999px; flex-shrink: 0; margin-left: 12px;
  }
  .invite-badge.joined { background: rgba(34, 197, 94, 0.12); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.2); }
  .invite-badge.pending { background: var(--color-surface); border: 1px solid var(--color-border); color: var(--color-text-muted); }
</style>
