<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import type { Coach } from '$lib/api.js'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  let loading = $state(false)

  // Initialise form values from loaded profile
  let profile = $derived(data.profile)

  let specialtiesDisplay = $derived((profile.specialties ?? []).join(', '))
</script>

<svelte:head><title>Profile — Sleeper Coaching</title></svelte:head>

<div class="page-header">
  <h1>Profile</h1>
  <p>Update your public coaching profile.</p>
</div>

{#if form?.error}
  <div class="alert alert-error" style="margin-bottom: 24px;">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success" style="margin-bottom: 24px;">Profile updated successfully.</div>
{/if}

<div class="form-panel" style="max-width: 720px;">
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
      <label class="label" for="name">Name <span style="color: var(--color-danger)">*</span></label>
      <input
        id="name"
        name="name"
        type="text"
        required
        value={profile.name}
      />
    </div>

    <div class="field">
      <label class="label" for="bio">Bio</label>
      <textarea
        id="bio"
        name="bio"
        rows="4"
        placeholder="Tell parents and kids a bit about yourself and your coaching style..."
      >{profile.bio ?? ''}</textarea>
    </div>

    <div class="field">
      <label class="label" for="photoUrl">Photo URL</label>
      <input
        id="photoUrl"
        name="photoUrl"
        type="url"
        placeholder="https://..."
        value={profile.photoUrl ?? ''}
      />
    </div>

    <div class="field-row">
      <div class="field">
        <label class="label" for="city">City <span style="color: var(--color-danger)">*</span></label>
        <input
          id="city"
          name="city"
          type="text"
          required
          placeholder="e.g. Nelson"
          value={profile.city}
        />
      </div>

      <div class="field">
        <label class="label" for="instagram">Instagram handle</label>
        <input
          id="instagram"
          name="instagram"
          type="text"
          placeholder="@yourhandle"
          value={profile.instagram ?? ''}
        />
      </div>
    </div>

    <div class="field">
      <label class="label" for="specialties">Specialties</label>
      <input
        id="specialties"
        name="specialties"
        type="text"
        placeholder="e.g. Beginner, Freestyle, Street — comma separated"
        value={specialtiesDisplay}
      />
      <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 4px;">
        Enter comma-separated list, e.g. Beginner, Freestyle, Street
      </p>
    </div>

    <div class="field">
      <label class="toggle-label">
        <input
          id="isActive"
          name="isActive"
          type="checkbox"
          style="width: auto;"
          checked={profile.isActive}
        />
        <span>Active — visible to parents booking sessions</span>
      </label>
    </div>

    <div class="field">
      <label class="label" for="groupMaxParticipants">Group lesson max participants</label>
      <input
        id="groupMaxParticipants"
        name="groupMaxParticipants"
        type="number"
        min="1"
        max="8"
        value={profile.groupMaxParticipants}
      />
      <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 4px;">
        Maximum 8 participants per group session.
      </p>
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
      <div class="field">
        <label class="label" for="bookingWindowMinDays">Min days advance booking</label>
        <input
          id="bookingWindowMinDays"
          name="bookingWindowMinDays"
          type="number"
          min="1"
          max="365"
          value={profile.bookingWindowMinDays}
        />
      </div>
      <div class="field">
        <label class="label" for="bookingWindowMaxDays">Max days advance booking</label>
        <input
          id="bookingWindowMaxDays"
          name="bookingWindowMaxDays"
          type="number"
          min="1"
          max="365"
          value={profile.bookingWindowMaxDays}
        />
      </div>
    </div>
    <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: -8px; margin-bottom: 16px;">
      Min 1, max 30 means customers can book from tomorrow up to 30 days ahead.
    </p>

    <div class="field">
      <label class="label" for="friendGroupMinParticipants">Friend group minimum signups</label>
      <input
        id="friendGroupMinParticipants"
        name="friendGroupMinParticipants"
        type="number"
        min="1"
        max="8"
        value={profile.friendGroupMinParticipants ?? 3}
      />
      <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 4px;">
        How many people must sign up before you'll review the request. Default 3.
      </p>
    </div>

    <div class="form-actions">
      <button class="btn btn-primary" type="submit" disabled={loading}>
        {loading ? 'Saving...' : 'Save profile'}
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
    margin-top: 8px;
  }

  .toggle-label {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  textarea {
    resize: vertical;
    min-height: 100px;
  }
</style>
