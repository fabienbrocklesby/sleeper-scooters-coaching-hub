<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()
  let showAddForm = $state(false)

  $effect(() => { if (form?.success) showAddForm = false })
</script>

<div class="page-header">
  <h1>Skateparks</h1>
  <p>Manage the list of parks coaches can operate at.</p>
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
      <tr><th>Name</th><th>City</th><th>Actions</th></tr>
    </thead>
    <tbody>
      {#each data.skateparks as park (park.id)}
        <tr>
          <td>{park.name}</td>
          <td>{park.city}</td>
          <td>
            <form method="POST" action="?/delete" use:enhance style="display:inline;">
              <input type="hidden" name="id" value={park.id} />
              <button class="btn btn-ghost" style="padding: 6px 14px; font-size: var(--text-xs); color: var(--color-danger);" type="submit">Delete</button>
            </form>
          </td>
        </tr>
      {:else}
        <tr><td colspan="3" style="text-align:center; color: var(--color-text-muted);">No skateparks yet.</td></tr>
      {/each}
    </tbody>
  </table>
</div>

<div style="margin-bottom: 24px;">
  <button class="btn btn-ghost" onclick={() => (showAddForm = !showAddForm)}>
    {showAddForm ? 'Cancel' : '+ Add Skatepark'}
  </button>
</div>

{#if showAddForm}
  <div class="form-panel">
    <h2 style="font-size: var(--text-lg); font-weight: 700; margin-bottom: 24px;">New Skatepark</h2>
    <form method="POST" action="?/create" use:enhance>
      <div class="field">
        <label class="label" for="name">Name *</label>
        <input id="name" name="name" type="text" required placeholder="e.g. Riverside Skatepark" />
      </div>
      <div class="field">
        <label class="label" for="city">City *</label>
        <input id="city" name="city" type="text" required placeholder="e.g. Nelson" />
      </div>
      <button class="btn btn-primary" type="submit">Create Skatepark</button>
    </form>
  </div>
{/if}
