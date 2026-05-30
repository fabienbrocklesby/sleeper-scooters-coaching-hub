<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import type { Skatepark } from '$lib/api.js'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  let exclusionSet = $state(
    new Set<string>(data.exclusions.map((e: { dayOfWeek: number; skateparkId: string }) => `${e.dayOfWeek}:${e.skateparkId}`))
  )

  function toggleExclusion(dow: number, parkId: string) {
    const key = `${dow}:${parkId}`
    const next = new Set(exclusionSet)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    exclusionSet = next
  }
</script>

<div class="page-header">
  <h1>My Parks</h1>
  <p>List the skateparks local to you, then set which days you're at each one.</p>
</div>

{#if form?.error}
  <div class="alert alert-error">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success">{form.success}</div>
{/if}

<div class="form-panel" style="margin-bottom: 24px;">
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

{#if data.parks.length > 1}
  <div class="form-panel">
    <h2 style="font-size: var(--text-base); font-weight: 700; margin-bottom: 4px;">Day exceptions</h2>
    <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-bottom: 16px;">
      Tick a cell to mark that you are NOT at that park on that day.
    </p>
    <form method="POST" action="?/setExclusions" use:enhance>
      <div style="overflow-x: auto;">
        <table class="exc-table">
          <thead>
            <tr>
              <th></th>
              {#each DAY_NAMES as day}
                <th>{day}</th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#each data.parks as park (park.id)}
              <tr>
                <td class="park-name">{park.name}</td>
                {#each [0,1,2,3,4,5,6] as dow}
                  <td class="exc-cell">
                    <input
                      type="checkbox"
                      name="exclusion"
                      value="{dow}:{park.id}"
                      checked={exclusionSet.has(`${dow}:${park.id}`)}
                      onchange={() => toggleExclusion(dow, park.id)}
                      style="width: auto;"
                    />
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <button class="btn btn-primary" type="submit" style="margin-top: 16px;">Save schedule</button>
    </form>
  </div>
{/if}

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

  .exc-table { border-collapse: collapse; min-width: 480px; width: 100%; }
  .exc-table th, .exc-table td { padding: 8px 12px; text-align: center; font-size: var(--text-sm); }
  .exc-table th { color: var(--color-text-muted); font-weight: 600; border-bottom: 1px solid var(--color-border); }
  .park-name { text-align: left; color: var(--color-text); white-space: nowrap; border-right: 1px solid var(--color-border); padding-right: 16px; }
  .exc-cell { border-bottom: 1px solid var(--color-border); }
</style>
