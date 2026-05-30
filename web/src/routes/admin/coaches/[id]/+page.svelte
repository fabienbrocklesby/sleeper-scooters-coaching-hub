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
    <div class="field">
      <label class="label" for="address">Update map pin address (optional)</label>
      <input
        id="address"
        name="address"
        type="text"
        placeholder="e.g. 40 Halifax St, Nelson, New Zealand"
      />
      <p style="font-size:var(--text-xs); color:var(--color-text-muted); margin-top: 4px;">
        {#if coach.latitude && coach.longitude}
          Map pin set ({coach.latitude.toFixed(4)}, {coach.longitude.toFixed(4)}). Enter a new address to move it.
        {:else}
          No map pin yet. Enter an address to place one.
        {/if}
        Not shown publicly.
      </p>
    </div>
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
