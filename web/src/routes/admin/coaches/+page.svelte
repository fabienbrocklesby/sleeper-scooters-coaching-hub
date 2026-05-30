<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import type { Coach } from '$lib/api.js'
  import { enhance } from '$app/forms'
  import { invalidateAll } from '$app/navigation'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  let showAddForm = $state(false)

  $effect(() => {
    if (form?.success) {
      showAddForm = false
    }
  })
</script>

<div class="page-header">
  <h1>Coaches</h1>
  <p>Manage coach accounts and profiles.</p>
</div>

{#if form?.error}
  <div class="alert alert-error">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success">{form.success}</div>
{/if}

<div class="table-wrap" style="margin-bottom: 32px;">
  <table>
    <thead>
      <tr>
        <th>Name</th>
        <th>City</th>
        <th>Private (NZD)</th>
        <th>Group (NZD)</th>
        <th>Status</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {#each data.coaches as coach (coach.id)}
        <tr>
          <td>{coach.name}</td>
          <td>{coach.city}</td>
          <td>${(coach.privateRateNzd / 100).toFixed(2)}</td>
          <td>${(coach.groupRateNzd / 100).toFixed(2)}</td>
          <td>
            {#if coach.isActive}
              <span style="color: var(--color-success)">Active</span>
            {:else}
              <span style="color: var(--color-text-muted)">Inactive</span>
            {/if}
          </td>
          <td>
            <a href="/admin/coaches/{coach.id}" class="btn btn-ghost" style="padding: 6px 14px; font-size: var(--text-xs);">Edit</a>
          </td>
        </tr>
      {:else}
        <tr>
          <td colspan="5" style="text-align:center; color: var(--color-text-muted);">No coaches yet.</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<div style="margin-bottom: 24px;">
  <button class="btn btn-ghost" onclick={() => (showAddForm = !showAddForm)}>
    {showAddForm ? 'Cancel' : '+ Add Coach'}
  </button>
</div>

{#if showAddForm}
  <div class="form-panel">
    <h2 style="font-size: var(--text-lg); font-weight: 700; margin-bottom: 24px;">New Coach</h2>
    <form method="POST" action="?/create" use:enhance>
      <div class="field">
        <label class="label" for="name">Name *</label>
        <input id="name" name="name" type="text" required />
      </div>
      <div class="field">
        <label class="label" for="email">Email *</label>
        <input id="email" name="email" type="email" required />
      </div>
      <div class="field">
        <label class="label" for="password">Password *</label>
        <input id="password" name="password" type="password" required />
      </div>
      <div class="field">
        <label class="label" for="city">City *</label>
        <input id="city" name="city" type="text" required />
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
        <div class="field">
          <label class="label" for="privateRateNzd">Private rate (NZD) *</label>
          <input id="privateRateNzd" name="privateRateNzd" type="number" min="0" step="0.01" required />
        </div>
        <div class="field">
          <label class="label" for="groupRateNzd">Group rate (NZD) *</label>
          <input id="groupRateNzd" name="groupRateNzd" type="number" min="0" step="0.01" required />
        </div>
      </div>
      <div class="field">
        <label class="label" for="bio">Bio</label>
        <textarea id="bio" name="bio" rows="3"></textarea>
      </div>
      <div class="field">
        <label class="label" for="photoUrl">Photo URL</label>
        <input id="photoUrl" name="photoUrl" type="text" />
      </div>
      <div class="field">
        <label class="label" for="instagram">Instagram handle</label>
        <input id="instagram" name="instagram" type="text" />
      </div>
      <div class="field">
        <label class="label" for="specialties">Specialties (comma-separated)</label>
        <input id="specialties" name="specialties" type="text" placeholder="e.g. Beginner, Tricks, Competition" />
      </div>
      <div class="field">
        <label class="label" for="address">Address for map pin (optional)</label>
        <input id="address" name="address" type="text" placeholder="e.g. 40 Halifax St, Nelson, New Zealand" />
        <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 4px;">
          Used to place the coach pin on the map. Not shown publicly.
        </p>
      </div>
      <div class="field" style="display:flex; align-items:center; gap:10px;">
        <input id="isActive" name="isActive" type="checkbox" style="width:auto;" />
        <label for="isActive" style="margin:0; font-size: var(--text-sm); color: var(--color-text-muted);">Active</label>
      </div>
      <button class="btn btn-primary" type="submit">Create Coach</button>
    </form>
  </div>
{/if}
