<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  let coach = $derived(data.coach)
</script>

<div class="page-header">
  <a href="/admin/coaches" style="font-size: var(--text-sm); color: var(--color-text-muted);">&larr; Back to coaches</a>
  <h1 style="margin-top: 8px;">Edit Coach</h1>
  <p>{coach.name}</p>
</div>

{#if form?.error}
  <div class="alert alert-error">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success">{form.success}</div>
{/if}

<div class="form-panel">
  <form method="POST" action="?/update" use:enhance>
    <div class="field">
      <label class="label" for="name">Name *</label>
      <input id="name" name="name" type="text" value={coach.name} required />
    </div>
    <div class="field">
      <label class="label" for="city">City *</label>
      <input id="city" name="city" type="text" value={coach.city} required />
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
      <div class="field">
        <label class="label" for="privateRateNzd">Private rate (NZD) *</label>
        <input
          id="privateRateNzd"
          name="privateRateNzd"
          type="number"
          min="0"
          step="0.01"
          value={(coach.privateRateNzd / 100).toFixed(2)}
          required
        />
      </div>
      <div class="field">
        <label class="label" for="groupRateNzd">Group rate (NZD) *</label>
        <input
          id="groupRateNzd"
          name="groupRateNzd"
          type="number"
          min="0"
          step="0.01"
          value={(coach.groupRateNzd / 100).toFixed(2)}
          required
        />
      </div>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
      <div class="field">
        <label class="label" for="latitude">Latitude</label>
        <input
          id="latitude"
          name="latitude"
          type="number"
          step="0.000001"
          min="-90"
          max="90"
          value={coach.latitude ?? ''}
          placeholder="-41.286"
        />
      </div>
      <div class="field">
        <label class="label" for="longitude">Longitude</label>
        <input
          id="longitude"
          name="longitude"
          type="number"
          step="0.000001"
          min="-180"
          max="180"
          value={coach.longitude ?? ''}
          placeholder="174.776"
        />
      </div>
    </div>
    <p style="font-size:var(--text-xs); color:var(--color-text-dim); margin:-8px 0 20px;">
      Get coordinates from Google Maps: right-click a location &rarr; copy lat/lng.
    </p>
    <div class="field">
      <label class="label" for="bio">Bio</label>
      <textarea id="bio" name="bio" rows="4">{coach.bio ?? ''}</textarea>
    </div>
    <div class="field">
      <label class="label" for="photoUrl">Photo URL</label>
      <input id="photoUrl" name="photoUrl" type="text" value={coach.photoUrl ?? ''} />
    </div>
    <div class="field">
      <label class="label" for="instagram">Instagram handle</label>
      <input id="instagram" name="instagram" type="text" value={coach.instagram ?? ''} />
    </div>
    <div class="field">
      <label class="label" for="specialties">Specialties (comma-separated)</label>
      <input
        id="specialties"
        name="specialties"
        type="text"
        value={coach.specialties.join(', ')}
        placeholder="e.g. Beginner, Tricks, Competition"
      />
    </div>
    <div class="field" style="display:flex; align-items:center; gap:10px;">
      <input
        id="isActive"
        name="isActive"
        type="checkbox"
        style="width:auto;"
        checked={coach.isActive}
      />
      <label for="isActive" style="margin:0; font-size: var(--text-sm); color: var(--color-text-muted);">Active</label>
    </div>
    <button class="btn btn-primary" type="submit">Save Changes</button>
  </form>
</div>
