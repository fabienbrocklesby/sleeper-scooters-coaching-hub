<script lang="ts">
  import type { SlotDay } from '$lib/api.js'

  interface Props {
    slotDays: SlotDay[]
    selectedDate: string | null
    selectedSlot: string | null
    onSelect: (date: string, slot: string) => void
  }

  let { slotDays, selectedDate, selectedSlot, onSelect }: Props = $props()

  let activeDay = $state<SlotDay | null>(null)

  $effect(() => {
    if (selectedDate) {
      activeDay = slotDays.find(d => d.date === selectedDate) ?? null
    }
  })

  function formatDate(dateStr: string): string {
    const d = new Date(dateStr + 'T12:00:00')
    return d.toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' })
  }

  function selectDay(day: SlotDay) {
    activeDay = day
    if (selectedDate !== day.date) {
      onSelect(day.date, '')
    }
  }
</script>

<div class="picker">
  <div class="day-tabs">
    {#each slotDays as day (day.date)}
      <button
        class="day-tab"
        class:active={activeDay?.date === day.date}
        onclick={() => selectDay(day)}
      >
        {formatDate(day.date)}
        <span class="slot-count">{day.slots.length}</span>
      </button>
    {/each}
  </div>

  {#if activeDay}
    <div class="slots-grid">
      {#each activeDay.slots as slot}
        {@const slotKey = `${activeDay.date}|${slot.start}`}
        {@const isSelected = selectedDate === activeDay.date && selectedSlot === slot.start}
        <button
          class="slot-btn"
          class:selected={isSelected}
          onclick={() => onSelect(activeDay!.date, slot.start)}
        >
          {slot.start}
        </button>
      {/each}
    </div>
  {:else if slotDays.length === 0}
    <p class="no-slots">No available slots in the next 2 weeks. Check back soon.</p>
  {:else}
    <p class="pick-day">Select a day above to see available times.</p>
  {/if}
</div>

<style>
  .picker { display: flex; flex-direction: column; gap: 16px; }

  .day-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .day-tab {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-text-muted);
    font-size: var(--text-sm);
    font-weight: 500;
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s, background 0.15s;
  }

  .day-tab:hover { border-color: var(--color-text-muted); color: var(--color-text); }
  .day-tab.active { border-color: var(--color-accent); color: var(--color-text); background: var(--color-accent-dim); }

  .slot-count {
    background: var(--color-surface-2);
    border-radius: 999px;
    padding: 1px 7px;
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--color-text-muted);
  }

  .day-tab.active .slot-count { background: rgba(255,77,0,0.2); color: var(--color-accent); }

  .slots-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
    gap: 8px;
  }

  .slot-btn {
    padding: 10px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-sm);
    font-weight: 600;
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s;
    text-align: center;
  }

  .slot-btn:hover { border-color: var(--color-accent); background: var(--color-accent-dim); }
  .slot-btn.selected { background: var(--color-accent); border-color: var(--color-accent); color: #fff; }

  .no-slots, .pick-day { color: var(--color-text-muted); font-size: var(--text-sm); padding: 16px 0; }
</style>
