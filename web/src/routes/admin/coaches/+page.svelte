<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  let showAddForm = $state(false)

  $effect(() => {
    if (form?.success) {
      showAddForm = false
      // Reset autocomplete when form closes
      addressQuery = ''
      suggestions = []
      pinLat = null
      pinLng = null
    }
  })

  // Address autocomplete for the create form
  let addressQuery = $state('')
  let suggestions = $state<Array<{ lat: string; lon: string; display_name: string }>>([])
  let pinLat = $state<number | null>(null)
  let pinLng = $state<number | null>(null)
  let searching = $state(false)
  let debounce: ReturnType<typeof setTimeout>

  function onAddressInput(e: Event) {
    addressQuery = (e.target as HTMLInputElement).value
    clearTimeout(debounce)
    if (addressQuery.length < 3) { suggestions = []; return }
    debounce = setTimeout(async () => {
      searching = true
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(addressQuery)}&format=json&limit=5&countrycodes=nz`
        )
        suggestions = await res.json()
      } catch { suggestions = [] }
      searching = false
    }, 400)
  }

  function selectSuggestion(s: { lat: string; lon: string; display_name: string }) {
    addressQuery = s.display_name
    pinLat = parseFloat(s.lat)
    pinLng = parseFloat(s.lon)
    suggestions = []
  }

  function hideSuggestions() {
    setTimeout(() => { suggestions = [] }, 150)
  }
</script>

<svelte:head><title>Coaches | Sleeper Coaching Admin</title></svelte:head>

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
          <td colspan="6" style="text-align:center; color: var(--color-text-muted);">No coaches yet.</td>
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
        <label class="label" for="address-new">Map pin location (optional)</label>
        <div class="autocomplete-wrap">
          <input
            id="address-new"
            name="address"
            type="text"
            value={addressQuery}
            oninput={onAddressInput}
            onblur={hideSuggestions}
            placeholder="Search NZ address, e.g. 40 Halifax St Nelson"
            autocomplete="off"
          />
          {#if searching}
            <div class="dropdown-status">Searching...</div>
          {:else if suggestions.length > 0}
            <ul class="suggestions">
              {#each suggestions as s}
                <li>
                  <button type="button" onclick={() => selectSuggestion(s)}>
                    {s.display_name}
                  </button>
                </li>
              {/each}
            </ul>
          {/if}
        </div>
        {#if pinLat !== null}
          <p class="hint success">✓ Pin confirmed. Not shown publicly.</p>
        {:else}
          <p class="hint">Search and select to place a map pin. Not shown publicly.</p>
        {/if}
        <input type="hidden" name="latitude" value={pinLat ?? ''} />
        <input type="hidden" name="longitude" value={pinLng ?? ''} />
      </div>

      <div class="field" style="display:flex; align-items:center; gap:10px;">
        <input id="isActive" name="isActive" type="checkbox" style="width:auto;" />
        <label for="isActive" style="margin:0; font-size: var(--text-sm); color: var(--color-text-muted);">Active</label>
      </div>
      <div class="field" style="display:flex; align-items:center; gap:10px;">
        <input id="isSponsored" name="isSponsored" type="checkbox" style="width:auto;" />
        <label for="isSponsored" style="margin:0; font-size: var(--text-sm); color: var(--color-text-muted);">Sleeper sponsored rider</label>
      </div>
      <button class="btn btn-primary" type="submit">Create Coach</button>
    </form>
  </div>
{/if}

<style>
  .autocomplete-wrap {
    position: relative;
  }

  .suggestions {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    z-index: 20;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-top: none;
    border-radius: 0 0 var(--radius) var(--radius);
    list-style: none;
    padding: 0;
    margin: 0;
    max-height: 220px;
    overflow-y: auto;
    box-shadow: var(--shadow-lg);
  }

  .suggestions li button {
    display: block;
    width: 100%;
    text-align: left;
    padding: 10px 12px;
    font-size: var(--text-sm);
    color: var(--color-text);
    background: none;
    cursor: pointer;
    border: none;
    border-bottom: 1px solid var(--color-border);
    font-family: var(--font);
    line-height: 1.4;
  }

  .suggestions li:last-child button {
    border-bottom: none;
  }

  .suggestions li button:hover {
    background: var(--color-surface-2);
    color: var(--color-accent);
  }

  .dropdown-status {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    padding: 8px 12px;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-top: none;
  }

  .hint {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
    margin-top: 4px;
  }

  .hint.success {
    color: var(--color-success);
  }
</style>
