<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import type { Skatepark } from '$lib/api.js'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  let selectedParkIds = $state(new Set<string>(data.coachParkIds))
  let exclusionSet = $state(
    new Set<string>(data.exclusions.map((e: { dayOfWeek: number; skateparkId: string }) => `${e.dayOfWeek}:${e.skateparkId}`))
  )

  let myParks = $derived(data.allParks.filter((p: Skatepark) => selectedParkIds.has(p.id)))

  function togglePark(id: string) {
    const next = new Set(selectedParkIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    selectedParkIds = next
  }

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
  <p>Select which skateparks you operate at and set your weekly schedule.</p>
</div>

{#if form?.error}
  <div class="alert alert-error">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success">{form.success}</div>
{/if}

<div class="form-panel" style="margin-bottom: 24px;">
  <h2 style="font-size: var(--text-base); font-weight: 700; margin-bottom: 16px;">Parks I operate at</h2>
  <form method="POST" action="?/setParks" use:enhance>
    {#each data.allParks as park (park.id)}
      <label class="check-row">
        <input
          type="checkbox"
          name="parkIds"
          value={park.id}
          checked={selectedParkIds.has(park.id)}
          onchange={() => togglePark(park.id)}
          style="width: auto;"
        />
        <span>{park.name} <span style="color: var(--color-text-muted); font-size: var(--text-sm);">— {park.city}</span></span>
      </label>
    {:else}
      <p style="color: var(--color-text-muted); font-size: var(--text-sm);">No skateparks set up yet. Ask an admin to add parks.</p>
    {/each}
    {#if data.allParks.length > 0}
      <button class="btn btn-primary" type="submit" style="margin-top: 16px;">Save parks</button>
    {/if}
  </form>
</div>

{#if myParks.length > 1}
  <div class="form-panel">
    <h2 style="font-size: var(--text-base); font-weight: 700; margin-bottom: 4px;">Day exceptions</h2>
    <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-bottom: 16px;">
      Check a cell to mark that you are NOT at that park on that day.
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
            {#each myParks as park (park.id)}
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
  .check-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 0;
    cursor: pointer;
    font-size: var(--text-sm);
    border-bottom: 1px solid var(--color-border);
  }
  .check-row:last-of-type { border-bottom: none; }

  .exc-table { border-collapse: collapse; min-width: 480px; width: 100%; }
  .exc-table th, .exc-table td { padding: 8px 12px; text-align: center; font-size: var(--text-sm); }
  .exc-table th { color: var(--color-text-muted); font-weight: 600; border-bottom: 1px solid var(--color-border); }
  .park-name { text-align: left; color: var(--color-text); white-space: nowrap; border-right: 1px solid var(--color-border); padding-right: 16px; }
  .exc-cell { border-bottom: 1px solid var(--color-border); }
</style>
