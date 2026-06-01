<script lang="ts">
	import type { PageData, ActionData } from './$types'
	import { enhance } from '$app/forms'
	import { page } from '$app/state'

	let { data, form }: { data: PageData; form: ActionData } = $props()

	let isAdult = $state(true)
</script>

<svelte:head><title>Friend Group Request | Sleeper Coaching</title></svelte:head>

<div class="request-page">
	{#if data.error || !data.request}
		<div class="not-found">
			<h1>Request not found</h1>
			<p>This link may have expired or the request no longer exists.</p>
			<a href="/" class="btn btn-ghost">Browse coaches</a>
		</div>
	{:else}
		{@const req = data.request}
		{@const d = new Date(req.preferredDate + 'T12:00:00')}
		{@const dateStr = d.toLocaleDateString('en-NZ', {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		})}
		{@const timeDisplay = req.preferredTime.slice(0, 5)}
		{@const [h] = req.preferredTime.split(':').map(Number)}
		{@const endTime = `${String(h + 1).padStart(2, '0')}:00`}

		<div class="request-hero">
			<div class="back-nav"><a href="/coaches" class="back-link">← All coaches</a></div>
			<h1>Friend Group Request</h1>
			<div class="request-meta">
				<span class="coach-name">{req.coachName}</span>
				{#if req.skateparkName}
					<span class="park-name">{req.skateparkName}</span>
				{:else}
					<span class="park-name">{req.city}</span>
				{/if}
				<span class="datetime">{dateStr}, {timeDisplay} to {endTime}</span>
			</div>

			<div class="status-bar">
				{#if req.status === 'pending'}
					<div class="signup-count">
						<span class="count-number">{req.signupCount}</span> of
						<span class="count-number">{req.minParticipants}</span> minimum spots filled
					</div>
					<div class="status-label pending">Waiting for signups</div>
				{:else if req.status === 'approved'}
					<div class="status-label approved">Session approved!</div>
				{:else}
					<div class="status-label rejected">Request not accepted</div>
				{/if}
			</div>
		</div>

		{#if req.status === 'approved'}
			<div class="approved-notice">
				<span class="approved-icon">✓</span>
				<div>
					<strong>Session approved</strong>
					<p>
						Sign up below and you'll receive a payment link by email to confirm your
						spot.
					</p>
				</div>
			</div>
		{:else if req.status === 'rejected'}
			<div class="rejected-panel">
				<h2>Unfortunately this request wasn't accepted</h2>
				<p>
					The coach isn't able to run this session. You can browse other coaches or try a
					different time.
				</p>
				<a href="/" class="btn btn-ghost">Browse coaches</a>
			</div>
		{/if}

		{#if req.status === 'pending' || req.status === 'approved'}
			<div class="share-section">
				<h2>Share this with your friends</h2>
				<p>Send this link to other parents. They can sign up below.</p>
				<div class="share-url">
					<input type="text" readonly value={page.url.href} />
				</div>
			</div>

			<div class="signup-panel">
				<h2>Add your spot</h2>

				{#if form?.joined}
					<div class="alert alert-success">
						{#if req.status === 'approved'}
							Check your email. We've sent you a payment link to confirm your spot.
						{:else}
							You're in! Share the link above with the other parents to fill the
							group.
						{/if}
					</div>
				{:else}
					{#if form?.error}
						<div class="alert alert-error" style="margin-bottom: 16px;">
							{form.error}
						</div>
					{/if}

					<form method="POST" action="?/signup" use:enhance class="signup-form">
						<div class="field">
							<label class="label" for="attendeeName"
								>Full name <span class="req">*</span></label
							>
							<input
								id="attendeeName"
								name="attendeeName"
								type="text"
								required
								placeholder="Alex Smith"
							/>
						</div>

						<div class="field age-check-field">
							<label class="toggle-label">
								<input type="checkbox" bind:checked={isAdult} />
								<input type="hidden" name="isAdult" value={isAdult ? '1' : '0'} />
								<span>I'm 18 or over</span>
							</label>
						</div>

						{#if isAdult}
							<div class="field">
								<label class="label" for="attendeeEmail"
									>Your email <span class="req">*</span></label
								>
								<input
									id="attendeeEmail"
									name="attendeeEmail"
									type="email"
									required
									placeholder="alex@example.com"
								/>
							</div>
						{:else}
							<div class="minor-section">
								<div class="minor-section-label">Guardian details</div>
								<div class="field">
									<label class="label" for="guardianName"
										>Guardian's full name <span class="req">*</span></label
									>
									<input
										id="guardianName"
										name="guardianName"
										type="text"
										required
										placeholder="Jane Smith"
									/>
								</div>
								<div class="field">
									<label class="label" for="guardianEmail"
										>Guardian's email <span class="req">*</span></label
									>
									<input
										id="guardianEmail"
										name="guardianEmail"
										type="email"
										required
										placeholder="jane@example.com"
									/>
								</div>
								<div class="field">
									<label class="label" for="guardianPhone"
										>Guardian's phone <span class="req">*</span></label
									>
									<input
										id="guardianPhone"
										name="guardianPhone"
										type="tel"
										required
										placeholder="021 123 4567"
									/>
								</div>
								<div class="field">
									<label class="label" for="attendeeAge"
										>Your age <span class="req">*</span></label
									>
									<input
										id="attendeeAge"
										name="attendeeAge"
										type="number"
										required
										min="3"
										max="17"
										placeholder="14"
									/>
								</div>
							</div>
						{/if}

						<div class="field">
							<label class="label" for="notes">Notes (optional)</label>
							<textarea
								id="notes"
								name="notes"
								rows="2"
								placeholder="Anything the coach should know..."
							></textarea>
						</div>
						<button class="btn btn-primary" type="submit"
							>Sign up for this session</button
						>
					</form>
				{/if}
			</div>
		{/if}
	{/if}
</div>

<style>
	.request-page {
		max-width: 640px;
		margin: 0 auto;
		padding: 0 24px 80px;
	}

	.not-found {
		text-align: center;
		padding: 80px 24px;
	}
	.not-found h1 {
		font-size: var(--text-2xl);
		margin-bottom: 12px;
	}
	.not-found p {
		color: var(--color-text-muted);
		margin-bottom: 24px;
	}

	.back-nav {
		padding: 24px 0 16px;
	}
	.back-link {
		font-size: var(--text-sm);
		color: var(--color-text-muted);
		transition: color 0.15s;
	}
	.back-link:hover {
		color: var(--color-text);
	}

	.request-hero {
		margin-bottom: 32px;
	}
	.request-hero h1 {
		font-size: var(--text-2xl);
		font-weight: 800;
		margin-bottom: 12px;
	}

	.request-meta {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin-bottom: 20px;
	}
	.coach-name {
		font-size: var(--text-base);
		font-weight: 700;
	}
	.park-name,
	.datetime {
		font-size: var(--text-sm);
		color: var(--color-text-muted);
	}

	.status-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 16px 20px;
		border-radius: var(--radius-lg);
		background: var(--color-surface-2);
		border: 1px solid var(--color-border);
	}

	.signup-count {
		font-size: var(--text-sm);
		color: var(--color-text-muted);
	}
	.count-number {
		font-weight: 700;
		color: var(--color-text);
		font-size: var(--text-base);
	}

	.status-label {
		font-size: var(--text-sm);
		font-weight: 600;
		padding: 4px 12px;
		border-radius: 999px;
	}
	.status-label.pending {
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		color: var(--color-text-muted);
	}
	.status-label.approved {
		background: #dcfce7;
		color: #166534;
	}
	.status-label.rejected {
		background: #fee2e2;
		color: #991b1b;
	}

	.approved-notice {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 14px 18px;
		border-radius: var(--radius);
		background: rgba(34, 197, 94, 0.08);
		border: 1px solid rgba(34, 197, 94, 0.2);
		margin-bottom: 20px;
	}
	.approved-icon {
		color: #4ade80;
		font-size: var(--text-base);
		font-weight: 700;
		flex-shrink: 0;
	}
	.approved-notice strong {
		font-size: var(--text-sm);
		font-weight: 700;
		color: #4ade80;
		display: block;
		margin-bottom: 2px;
	}
	.approved-notice p {
		font-size: var(--text-sm);
		color: var(--color-text-muted);
		margin: 0;
	}

	.rejected-panel {
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		padding: 32px;
		text-align: center;
		margin-bottom: 24px;
	}
	.rejected-panel h2 {
		font-size: var(--text-lg);
		font-weight: 700;
		margin-bottom: 8px;
	}
	.rejected-panel p {
		color: var(--color-text-muted);
		font-size: var(--text-sm);
		margin-bottom: 20px;
	}

	.share-section {
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		padding: 24px;
		margin-bottom: 24px;
	}
	.share-section h2 {
		font-size: var(--text-base);
		font-weight: 700;
		margin-bottom: 6px;
	}
	.share-section p {
		font-size: var(--text-sm);
		color: var(--color-text-muted);
		margin-bottom: 12px;
	}
	.share-url input {
		width: 100%;
		font-size: var(--text-xs);
		color: var(--color-text-muted);
		background: var(--color-surface-2);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		padding: 8px 12px;
	}

	.signup-panel {
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		padding: 24px;
	}
	.signup-panel h2 {
		font-size: var(--text-base);
		font-weight: 700;
		margin-bottom: 20px;
	}

	.req {
		color: var(--color-danger);
	}
	textarea {
		resize: vertical;
		min-height: 60px;
	}

	.age-check-field {
		margin-bottom: 12px;
	}
	.toggle-label {
		display: flex;
		align-items: center;
		gap: 10px;
		cursor: pointer;
		font-size: var(--text-sm);
		color: var(--color-text-muted);
	}
	.minor-section {
		background: var(--color-surface-2);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		padding: 16px;
		margin-bottom: 4px;
	}
	.minor-section-label {
		font-size: var(--text-xs);
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--color-text-dim);
		margin-bottom: 16px;
	}
</style>
