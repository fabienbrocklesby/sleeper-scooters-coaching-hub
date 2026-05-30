<script lang="ts">
  import { api } from '$lib/api.js'

  interface Props {
    coachId: string
    bookingType: 'private' | 'group'
    lessonDate?: string
    startTime?: string
    groupLessonId?: string
    priceNzd: number
    coachName: string
    whenDisplay: string
    skateparkId?: string
    skateparkName?: string
  }

  let { coachId, bookingType, lessonDate, startTime, groupLessonId, priceNzd, coachName, whenDisplay, skateparkId, skateparkName }: Props = $props()

  let parentName = $state('')
  let parentEmail = $state('')
  let childName = $state('')
  let childAge = $state('')
  let notes = $state('')
  let submitting = $state(false)
  let error = $state('')

  async function submit(e: SubmitEvent) {
    e.preventDefault()
    if (submitting) return
    error = ''
    submitting = true

    try {
      const result = await api.createBooking({
        coachId,
        bookingType,
        parentName,
        parentEmail,
        childName,
        childAge: childAge ? Number(childAge) : undefined,
        lessonDate,
        startTime,
        groupLessonId,
        skateparkId: skateparkId || undefined,
        notes: notes || undefined
      })
      window.location.href = result.checkout_url
    } catch (err) {
      error = err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      submitting = false
    }
  }

  const priceDisplay = $derived(`$${(priceNzd / 100).toFixed(0)}`)
</script>

<div class="booking-form-wrap">
  <div class="booking-summary">
    <div class="summary-row">
      <span class="label-text">Coach</span>
      <span>{coachName}</span>
    </div>
    <div class="summary-row">
      <span class="label-text">When</span>
      <span>{whenDisplay}</span>
    </div>
    {#if skateparkName}
      <div class="summary-row">
        <span class="label-text">Park</span>
        <span>{skateparkName}</span>
      </div>
    {/if}
    <div class="summary-row">
      <span class="label-text">Price</span>
      <strong class="price">{priceDisplay}</strong>
    </div>
  </div>

  {#if error}
    <div class="alert alert-error">{error}</div>
  {/if}

  <form onsubmit={submit}>
    <div class="field">
      <label class="label" for="parentName">Your name</label>
      <input id="parentName" type="text" bind:value={parentName} required placeholder="Jane Smith" />
    </div>
    <div class="field">
      <label class="label" for="parentEmail">Your email</label>
      <input id="parentEmail" type="email" bind:value={parentEmail} required placeholder="jane@example.com" />
    </div>
    <div class="form-row">
      <div class="field">
        <label class="label" for="childName">Child's name</label>
        <input id="childName" type="text" bind:value={childName} required placeholder="Alex" />
      </div>
      <div class="field">
        <label class="label" for="childAge">Age (optional)</label>
        <input id="childAge" type="number" bind:value={childAge} min="3" max="18" placeholder="10" />
      </div>
    </div>
    <div class="field">
      <label class="label" for="notes">Notes (optional)</label>
      <textarea id="notes" bind:value={notes} rows="3" placeholder="Any experience level, injuries, or anything the coach should know..."></textarea>
    </div>

    <button type="submit" class="btn btn-primary submit-btn" disabled={submitting}>
      {submitting ? 'Redirecting to checkout...' : `Continue to payment · ${priceDisplay}`}
    </button>
  </form>
</div>

<style>
  .booking-form-wrap { display: flex; flex-direction: column; gap: 20px; }

  .booking-summary {
    background: var(--color-surface-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .summary-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: var(--text-sm);
  }

  .label-text { color: var(--color-text-muted); }

  .price { font-size: var(--text-lg); color: var(--color-text); }

  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  .submit-btn { width: 100%; margin-top: 8px; padding: 14px; font-size: var(--text-base); }
</style>
