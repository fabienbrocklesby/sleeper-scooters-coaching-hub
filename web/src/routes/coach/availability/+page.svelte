<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import type { Skatepark } from '$lib/api.js'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  let slots = $state<{ dayOfWeek: number; startTime: string; endTime: string }[]>(
    data.availability.map((s: { dayOfWeek: number; startTime: string; endTime: string }) => ({
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime: s.endTime
    }))
  )

  // exclusions: set of "dayOfWeek:skateparkId" strings where coach is NOT at that park
  let exclusionSet = $state(
    new Set<string>(
      data.exclusions.map((e: { dayOfWeek: number; skateparkId: string }) => `${e.dayOfWeek}:${e.skateparkId}`)
    )
  )

  let activeDay = $state(1)
  let newStart = $state('09:00')
  let newEnd = $state('17:00')

  let daySlots = $derived(slots.filter(s => s.dayOfWeek === activeDay))

  let parks: Skatepark[] = data.parks

  function addSlot() {
    if (newStart >= newEnd) return
    slots = [...slots, { dayOfWeek: activeDay, startTime: newStart, endTime: newEnd }]
  }

  function removeSlot(index: number) {
    const target = daySlots[index]
    const globalIndex = slots.findIndex(
      (s, i) => s.dayOfWeek === target.dayOfWeek &&
                s.startTime === target.startTime &&
                s.endTime === target.endTime &&
                slots.indexOf(s) === i
    )
    if (globalIndex !== -1) {
      slots = slots.filter((_, i) => i !== globalIndex)
    }
  }

  function hasSlotsOnDay(day: number): boolean {
    return slots.some(s => s.dayOfWeek === day)
  }

  function toggleExclusion(dow: number, parkId: string) {
    const key = `${dow}:${parkId}`
    const next = new Set(exclusionSet)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    exclusionSet = next
  }

  let exclusionsArray = $derived(
    [...exclusionSet].map(key => {
      const [day, parkId] = key.split(':')
      return { dayOfWeek: parseInt(day, 10), skateparkId: parkId }
    })
  )
</script>

<svelte:head><title>Availability — Sleeper Coaching</title></svelte:head>

<div class="page-header">
  <h1>Availability</h1>
  <p>Set your weekly availability windows. These determine when parents can book private sessions.</p>
</div>

{#if form?.error}
  <div class="alert alert-error" style="margin-bottom: 24px;">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success" style="margin-bottom: 24px;">Availability saved successfully.</div>
{/if}

<div class="avail-editor">
  <div class="day-tabs">
    {#each DAYS as day, i}
      <button
        class="day-tab"
        class:active={activeDay === i}
        class:has-slots={hasSlotsOnDay(i)}
        onclick={() => activeDay = i}
        type="button"
      >
        {day}
        {#if hasSlotsOnDay(i)}
          <span class="dot"></span>
        {/if}
      </button>
    {/each}
  </div>

  <div class="day-panel">
    <h3 class="day-heading">{DAYS[activeDay]}</h3>

    {#if daySlots.length === 0}
      <p class="empty-day">No windows set for {DAYS[activeDay]}. Add one below.</p>
    {:else}
      <div class="slot-list">
        {#each daySlots as slot, i (slot.startTime + slot.endTime + i)}
          <div class="slot-row">
            <span class="slot-time">{slot.startTime} – {slot.endTime}</span>
            <button class="btn btn-ghost remove-btn" type="button" onclick={() => removeSlot(i)}>
              Remove
            </button>
          </div>
        {/each}
      </div>
    {/if}

    <div class="add-window">
      <h4>Add window</h4>
      <div class="time-inputs">
        <div class="field">
          <label class="label" for="new-start">Start time</label>
          <input id="new-start" type="time" bind:value={newStart} />
        </div>
        <div class="field">
          <label class="label" for="new-end">End time</label>
          <input id="new-end" type="time" bind:value={newEnd} />
        </div>
        <button
          class="btn btn-ghost"
          type="button"
          onclick={addSlot}
          disabled={newStart >= newEnd}
        >
          Add
        </button>
      </div>
      {#if newStart >= newEnd}
        <p class="time-error">End time must be after start time.</p>
      {/if}
    </div>

    {#if parks.length > 1}
      <div class="parks-section">
        <h4>Parks on {DAYS[activeDay]}</h4>
        <p class="parks-hint">By default you're available at all your parks. Uncheck any you won't be at.</p>
        <div class="park-checks">
          {#each parks as park (park.id)}
            {@const excluded = exclusionSet.has(`${activeDay}:${park.id}`)}
            <label class="park-check-row">
              <input
                type="checkbox"
                checked={!excluded}
                onchange={() => toggleExclusion(activeDay, park.id)}
                style="width: auto;"
              />
              <span class:muted={excluded}>{park.name}</span>
            </label>
          {/each}
        </div>
      </div>
    {/if}
  </div>

  <form method="POST" use:enhance class="save-form">
    <input type="hidden" name="slots" value={JSON.stringify(slots)} />
    <input type="hidden" name="exclusions" value={JSON.stringify(exclusionsArray)} />
    <button class="btn btn-primary" type="submit">Save availability</button>
  </form>
</div>

<style>
  .avail-editor { max-width: 600px; }

  .day-tabs {
    display: flex;
    gap: 8px;
    margin-bottom: 24px;
    flex-wrap: wrap;
  }

  .day-tab {
    position: relative;
    padding: 8px 16px;
    border-radius: var(--radius-sm);
    font-size: var(--text-sm);
    font-weight: 600;
    background: var(--color-surface-2);
    color: var(--color-text-muted);
    border: 1px solid var(--color-border);
    cursor: pointer;
    transition: background 0.15s, color 0.15s, border-color 0.15s;
  }

  .day-tab:hover { color: var(--color-text); border-color: var(--color-text-muted); }
  .day-tab.active { background: var(--color-accent-dim); color: var(--color-accent); border-color: var(--color-accent); }

  .dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--color-accent);
    margin-left: 6px;
    vertical-align: middle;
  }

  .day-panel {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: 24px;
    margin-bottom: 24px;
  }

  .day-heading { font-size: var(--text-base); font-weight: 700; margin-bottom: 16px; }

  .empty-day { color: var(--color-text-muted); font-size: var(--text-sm); margin-bottom: 24px; }

  .slot-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 24px; }

  .slot-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--color-surface-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: 10px 16px;
  }

  .slot-time { font-size: var(--text-sm); font-weight: 600; font-variant-numeric: tabular-nums; }
  .remove-btn { padding: 6px 12px; font-size: var(--text-xs); }

  .add-window h4 {
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text-muted);
    margin-bottom: 12px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .time-inputs { display: flex; align-items: flex-end; gap: 12px; }
  .time-inputs .field { flex: 1; margin-bottom: 0; }
  .time-inputs .btn { flex-shrink: 0; padding: 10px 20px; }
  .time-error { font-size: var(--text-xs); color: var(--color-danger); margin-top: 8px; }

  .parks-section {
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid var(--color-border);
  }

  .parks-section h4 {
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text-muted);
    margin-bottom: 4px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .parks-hint {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    margin-bottom: 12px;
  }

  .park-checks { display: flex; flex-direction: column; gap: 8px; }

  .park-check-row {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: var(--text-sm);
    cursor: pointer;
  }

  .muted { color: var(--color-text-muted); text-decoration: line-through; }

  .save-form { display: flex; }
</style>
