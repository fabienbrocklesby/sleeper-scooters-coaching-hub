<script lang="ts">
  import type { Snippet } from 'svelte'
  import { slide } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'

  interface Props {
    summary: Snippet
    detail: Snippet
    onopen?: () => void
    accent?: boolean
    disabled?: boolean
  }

  let { summary, detail, onopen, accent = false, disabled = false }: Props = $props()

  let open = $state(false)
  let hasOpened = $state(false)

  function toggle() {
    if (disabled) return
    open = !open
    if (open && !hasOpened) {
      hasOpened = true
      onopen?.()
    }
  }

  function handleKey(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle() }
  }
</script>

<div
  class="expandable-card"
  class:open
  class:accent
  class:disabled
  onclick={toggle}
  onkeydown={handleKey}
  role="button"
  tabindex={disabled ? -1 : 0}
  aria-expanded={open}
>
  <div class="expandable-summary">
    <div class="summary-content">
      {@render summary()}
    </div>
    {#if !disabled}
      <div class="expand-chevron" class:open aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </div>
    {/if}
  </div>

  {#if open}
    <div class="expandable-detail" transition:slide={{ duration: 220, easing: cubicOut }}>
      {@render detail()}
    </div>
  {/if}
</div>

<style>
  .expandable-card {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    overflow: hidden;
    transition:
      border-color var(--dur-fast) ease,
      background-color var(--dur-fast) ease;
    outline: none;
  }

  .expandable-card:not(.disabled) {
    cursor: pointer;
  }

  .expandable-card:not(.disabled):hover {
    background-color: var(--color-surface-2);
    border-color: var(--color-text-dim);
  }

  .expandable-card:not(.disabled):active {
    background-color: var(--color-surface-2);
  }

  .expandable-card.open {
    border-color: rgba(192, 57, 43, 0.35);
  }

  .expandable-card.accent {
    background: var(--color-accent-dim);
    border-color: rgba(192, 57, 43, 0.25);
  }

  .expandable-card:focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: -2px;
  }

  .expandable-summary {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
  }

  .summary-content {
    flex: 1;
    min-width: 0;
  }

  .expand-chevron {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    color: var(--color-text-dim);
    transition: transform var(--dur-base) var(--ease-standard), color var(--dur-fast) ease;
  }

  .expandable-card:hover .expand-chevron {
    color: var(--color-text-muted);
  }

  .expand-chevron.open {
    transform: rotate(180deg);
    color: var(--color-accent);
  }

  .expand-chevron svg {
    width: 100%;
    height: 100%;
  }

  .expandable-detail {
    padding: 12px 16px 16px;
    border-top: 1px solid var(--color-border);
  }
</style>
