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

  let attendeeName = $state('')
  let skillLevel = $state('')
  let isAdult = $state(true)
  let attendeeEmail = $state('')
  let guardianName = $state('')
  let guardianEmail = $state('')
  let guardianPhone = $state('')
  let attendeeAge = $state('')
  let notes = $state('')
  let submitting = $state(false)
  let error = $state('')

  async function submit(e: SubmitEvent) {
    e.preventDefault()
    if (submitting) return
    error = ''
    submitting = true

    const notesPrefix = skillLevel ? `[Skill: ${skillLevel}]` : ''
    const fullNotes = [notesPrefix, notes].filter(Boolean).join('\n') || undefined

    try {
      const result = await api.createBooking({
        coachId,
        bookingType,
        parentName: isAdult ? attendeeName : guardianName,
        parentEmail: isAdult ? attendeeEmail : guardianEmail,
        parentPhone: isAdult ? undefined : (guardianPhone || undefined),
        childName: attendeeName,
        childAge: isAdult ? undefined : (attendeeAge ? Number(attendeeAge) : undefined),
        lessonDate,
        startTime,
        groupLessonId,
        skateparkId: skateparkId || undefined,
        notes: fullNotes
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
      <label class="label" for="attendeeName">Full name</label>
      <input id="attendeeName" type="text" bind:value={attendeeName} required placeholder="Alex Smith" />
    </div>

    <div class="field">
      <label class="label" for="skillLevel">Skill level</label>
      <select id="skillLevel" bind:value={skillLevel} required>
        <option value="" disabled>Select your level</option>
        <option value="Beginner">Beginner</option>
        <option value="Intermediate">Intermediate</option>
        <option value="Advanced">Advanced</option>
        <option value="Not sure">Not sure</option>
      </select>
    </div>

    <div class="field age-check-field">
      <label class="toggle-label">
        <input type="checkbox" bind:checked={isAdult} />
        <span>I'm 18 or over</span>
      </label>
    </div>

    {#if isAdult}
      <div class="field">
        <label class="label" for="attendeeEmail">Your email</label>
        <input id="attendeeEmail" type="email" bind:value={attendeeEmail} required placeholder="alex@example.com" />
      </div>
    {:else}
      <div class="minor-section">
        <div class="minor-section-label">Guardian details</div>
        <div class="field">
          <label class="label" for="guardianName">Guardian's full name</label>
          <input id="guardianName" type="text" bind:value={guardianName} required placeholder="Jane Smith" />
        </div>
        <div class="field">
          <label class="label" for="guardianEmail">Guardian's email</label>
          <input id="guardianEmail" type="email" bind:value={guardianEmail} required placeholder="jane@example.com" />
        </div>
        <div class="field">
          <label class="label" for="guardianPhone">Guardian's phone</label>
          <input id="guardianPhone" type="tel" bind:value={guardianPhone} required placeholder="021 123 4567" />
        </div>
        <div class="field">
          <label class="label" for="attendeeAge">Your age</label>
          <input id="attendeeAge" type="number" bind:value={attendeeAge} required min="3" max="17" placeholder="14" />
        </div>
      </div>
    {/if}

    <div class="field">
      <label class="label" for="notes">Notes (optional)</label>
      <textarea id="notes" bind:value={notes} rows="3" placeholder="Any injuries, questions, or anything the coach should know..."></textarea>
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

  .age-check-field { margin-bottom: 12px; }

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

  .minor-section .field:last-child { margin-bottom: 0; }

  .submit-btn { width: 100%; margin-top: 8px; padding: 14px; font-size: var(--text-base); }
</style>
