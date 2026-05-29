<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import type { Coach } from '$lib/api.js'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  let loading = $state(false)

  // Initialise form values from loaded profile
  let profile: Coach = data.profile

  // hourlyRate comes in as cents — display as dollars
  let hourlyRateDisplay = $derived(
    form?.hourlyRate != null
      ? form.hourlyRate
      : (profile.hourlyRate / 100).toFixed(2)
  )

  let specialtiesDisplay = $derived(
    form?.specialties != null
      ? form.specialties
      : (profile.specialties ?? []).join(', ')
  )
</script>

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
      <label class="label" for="name">Name <span style="color: var(--color-danger)">*</span></label>
      <input
        id="name"
        name="name"
        type="text"
        required
        value={form?.name ?? profile.name}
      />
    </div>

    <div class="field">
      <label class="label" for="bio">Bio</label>
      <textarea
        id="bio"
        name="bio"
        rows="4"
        placeholder="Tell parents and kids a bit about yourself and your coaching style..."
      >{form?.bio ?? profile.bio ?? ''}</textarea>
    </div>

    <div class="field">
      <label class="label" for="photoUrl">Photo URL</label>
      <input
        id="photoUrl"
        name="photoUrl"
        type="url"
        placeholder="https://..."
        value={form?.photoUrl ?? profile.photoUrl ?? ''}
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
          value={form?.city ?? profile.city}
        />
      </div>

      <div class="field">
        <label class="label" for="instagram">Instagram handle</label>
        <input
          id="instagram"
          name="instagram"
          type="text"
          placeholder="@yourhandle"
          value={form?.instagram ?? profile.instagram ?? ''}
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
      <label class="label" for="hourlyRate">Hourly rate (NZD $)</label>
      <input
        id="hourlyRate"
        name="hourlyRate"
        type="number"
        min="0"
        step="0.01"
        placeholder="e.g. 60.00"
        value={hourlyRateDisplay}
      />
      <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 4px;">
        Enter rate in dollars. E.g. enter 60 for $60.00/hr NZD.
      </p>
    </div>

    <div class="field">
      <label class="toggle-label">
        <input
          id="isActive"
          name="isActive"
          type="checkbox"
          style="width: auto;"
          checked={form?.isActive != null ? form.isActive : profile.isActive}
        />
        <span>Active — visible to parents booking sessions</span>
      </label>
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
