<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  let loading = $state(false)
</script>

<svelte:head><title>New Group Lesson | Sleeper Coaching</title></svelte:head>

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
    <input type="hidden" name="city" value={data.city} />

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

    <div class="field">
      <label class="label" for="locationName">Location <span style="color: var(--color-danger)">*</span></label>
      {#if data.parks.length > 0}
        <select id="locationName" name="locationName" required>
          <option value="" disabled selected={!form?.locationName}>Choose a park...</option>
          {#each data.parks as park (park.id)}
            <option value={park.name} selected={form?.locationName === park.name}>{park.name}</option>
          {/each}
        </select>
      {:else}
        <p class="no-parks-hint">
          You haven't added any parks yet. <a href="/coach/parks">Add parks in My Parks</a> first.
        </p>
        <input type="hidden" name="locationName" value="" />
      {/if}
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

    <div class="form-actions">
      <a href="/coach/lessons" class="btn btn-ghost">Cancel</a>
      <button class="btn btn-primary" type="submit" disabled={loading || data.parks.length === 0}>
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

  .no-parks-hint {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    padding: 12px;
    background: var(--color-surface-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
  }

  .no-parks-hint a {
    color: var(--color-accent);
  }
</style>
