<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()
</script>

<svelte:head><title>My Parks | Sleeper Coaching</title></svelte:head>

<div class="page-header">
  <h1>My Parks</h1>
  <p>List the skateparks local to you. Set which days you're at each park on the <a href="/coach/availability">Availability</a> page.</p>
</div>

{#if form?.error}
  <div class="alert alert-error">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success">{form.success}</div>
{/if}

<div class="form-panel">
  <h2 style="font-size: var(--text-base); font-weight: 700; margin-bottom: 16px;">My skateparks</h2>

  {#if data.parks.length > 0}
    <div class="park-list">
      {#each data.parks as park (park.id)}
        <div class="park-row">
          <span class="park-row-name">{park.name}</span>
          <form method="POST" action="?/deletePark" use:enhance style="display:inline;">
            <input type="hidden" name="id" value={park.id} />
            <button class="btn btn-ghost delete-btn" type="submit">Remove</button>
          </form>
        </div>
      {/each}
    </div>
  {:else}
    <p style="color: var(--color-text-muted); font-size: var(--text-sm); margin-bottom: 16px;">No parks added yet.</p>
  {/if}

  <form method="POST" action="?/addPark" use:enhance class="add-form">
    <input name="name" type="text" placeholder="Park name, e.g. Riverside Skatepark" required />
    <button class="btn btn-primary" type="submit">Add park</button>
  </form>
</div>

<style>
  .park-list { margin-bottom: 16px; }

  .park-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 0;
    border-bottom: 1px solid var(--color-border);
    font-size: var(--text-sm);
  }
  .park-row:last-child { border-bottom: none; }
  .park-row-name { font-weight: 500; }

  .delete-btn {
    padding: 4px 12px;
    font-size: var(--text-xs);
    color: var(--color-danger);
  }

  .add-form {
    display: flex;
    gap: 10px;
    align-items: center;
    margin-top: 12px;
  }
  .add-form input {
    flex: 1;
  }
</style>
