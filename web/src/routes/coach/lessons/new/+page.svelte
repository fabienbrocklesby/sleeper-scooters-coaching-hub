<script lang="ts">
  import type { ActionData } from './$types'
  import { enhance } from '$app/forms'

  let { form }: { form: ActionData } = $props()

  let loading = $state(false)
</script>

<div class="page-header">
  <h1>New Group Lesson</h1>
  <p>Create a group session for participants to book into.</p>
</div>

{#if form?.error}
  <div class="alert alert-error" style="margin-bottom: 24px;">{form.error}</div>
{/if}

<div class="form-panel">
  <form
    method="POST"
    use:enhance={() => {
      loading = true
      return async ({ update }) => {
        loading = false
        await update()
      }
    }}
  >
    <div class="field">
      <label class="label" for="title">Title <span style="color: var(--color-danger)">*</span></label>
      <input
        id="title"
        name="title"
        type="text"
        placeholder="e.g. Beginner Scooter Skills"
        required
        value={form?.title ?? ''}
      />
    </div>

    <div class="field">
      <label class="label" for="description">Description</label>
      <textarea
        id="description"
        name="description"
        rows="3"
        placeholder="What will participants learn or do?"
      >{form?.description ?? ''}</textarea>
    </div>

    <div class="field-row">
      <div class="field">
        <label class="label" for="locationName">Location name <span style="color: var(--color-danger)">*</span></label>
        <input
          id="locationName"
          name="locationName"
          type="text"
          placeholder="e.g. Trafalgar Park Skate Area"
          required
          value={form?.locationName ?? ''}
        />
      </div>

      <div class="field">
        <label class="label" for="city">City <span style="color: var(--color-danger)">*</span></label>
        <input
          id="city"
          name="city"
          type="text"
          placeholder="e.g. Nelson"
          required
          value={form?.city ?? ''}
        />
      </div>
    </div>

    <div class="field">
      <label class="label" for="startsAt">Start date & time <span style="color: var(--color-danger)">*</span></label>
      <input
        id="startsAt"
        name="startsAt"
        type="datetime-local"
        required
        value={form?.startsAt ?? ''}
      />
    </div>

    <div class="field-row">
      <div class="field">
        <label class="label" for="durationMinutes">Duration (minutes)</label>
        <input
          id="durationMinutes"
          name="durationMinutes"
          type="number"
          min="1"
          value={form?.durationMinutes ?? 60}
        />
      </div>

      <div class="field">
        <label class="label" for="maxParticipants">Max participants</label>
        <input
          id="maxParticipants"
          name="maxParticipants"
          type="number"
          min="1"
          value={form?.maxParticipants ?? 10}
        />
      </div>
    </div>

    <div class="field">
      <label class="label" for="priceNzd">Price (NZD $)</label>
      <input
        id="priceNzd"
        name="priceNzd"
        type="number"
        min="0"
        step="0.01"
        placeholder="e.g. 45.00"
        value={form?.priceNzd ?? ''}
      />
      <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 4px;">
        Enter price in dollars. E.g. enter 45 for $45.00 NZD.
      </p>
    </div>

    <div class="form-actions">
      <a href="/coach/lessons" class="btn btn-ghost">Cancel</a>
      <button class="btn btn-primary" type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create lesson'}
      </button>
    </div>
  </form>
</div>

<style>
  .field-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .form-actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    margin-top: 8px;
  }

  textarea {
    resize: vertical;
    min-height: 80px;
  }
</style>
