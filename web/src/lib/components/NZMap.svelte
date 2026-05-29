<script lang="ts">
  interface Region {
    id: string
    label: string
    cx: number
    cy: number
  }

  const regions: Region[] = [
    { id: 'Auckland', label: 'Auckland', cx: 152, cy: 82 },
    { id: 'Hamilton', label: 'Waikato', cx: 148, cy: 110 },
    { id: 'Tauranga', label: 'Bay of Plenty', cx: 172, cy: 104 },
    { id: 'Wellington', label: 'Wellington', cx: 158, cy: 192 },
    { id: 'Nelson', label: 'Nelson', cx: 122, cy: 218 },
    { id: 'Christchurch', label: 'Canterbury', cx: 126, cy: 268 },
    { id: 'Dunedin', label: 'Otago', cx: 118, cy: 318 },
  ]

  interface Props {
    selected: string | null
    onSelect: (region: string) => void
  }

  let { selected, onSelect }: Props = $props()
</script>

<div class="map-wrap">
  <svg
    viewBox="0 0 280 420"
    xmlns="http://www.w3.org/2000/svg"
    class="nz-map"
    aria-label="New Zealand map — select your region"
  >
    <!-- North Island simplified outline -->
    <path
      d="M 170 40 L 185 52 L 192 68 L 188 85 L 178 98 L 175 112 L 180 125 L 172 140 L 162 148 L 155 158 L 150 170 L 145 180 L 140 188 L 135 195 L 138 200 L 148 198 L 162 195 L 168 198 L 165 205 L 155 210 L 148 215 L 142 210 L 135 202 L 125 200 L 118 195 L 112 188 L 110 178 L 115 168 L 118 158 L 122 148 L 120 138 L 118 125 L 122 112 L 128 100 L 130 88 L 135 75 L 140 62 L 148 50 Z"
      fill="var(--color-surface-2)"
      stroke="var(--color-border)"
      stroke-width="1.5"
    />
    <!-- South Island simplified outline -->
    <path
      d="M 142 210 L 148 215 L 155 210 L 165 205 L 168 198 L 175 200 L 180 210 L 178 222 L 172 232 L 165 240 L 158 248 L 152 258 L 148 268 L 145 278 L 142 292 L 138 305 L 132 318 L 125 328 L 118 335 L 110 338 L 102 332 L 95 322 L 92 310 L 95 298 L 100 288 L 102 275 L 98 262 L 95 248 L 92 235 L 95 222 L 100 212 L 108 205 L 118 200 L 125 200 L 132 202 L 138 207 Z"
      fill="var(--color-surface-2)"
      stroke="var(--color-border)"
      stroke-width="1.5"
    />
    <!-- Stewart Island -->
    <path
      d="M 108 345 L 112 340 L 118 342 L 120 348 L 116 354 L 110 352 Z"
      fill="var(--color-surface-2)"
      stroke="var(--color-border)"
      stroke-width="1"
    />

    <!-- Region markers -->
    {#each regions as region}
      {@const isSelected = selected === region.id}
      <g
        class="region-marker"
        class:is-selected={isSelected}
        onclick={() => onSelect(region.id)}
        role="button"
        tabindex="0"
        aria-label={region.label}
        onkeydown={(e) => e.key === 'Enter' && onSelect(region.id)}
      >
        <circle
          cx={region.cx}
          cy={region.cy}
          r={isSelected ? 10 : 8}
          class="region-dot"
        />
        <text
          x={region.cx}
          y={region.cy + 20}
          text-anchor="middle"
          class="region-label"
        >
          {region.label}
        </text>
      </g>
    {/each}
  </svg>
</div>

<style>
  .map-wrap {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 16px;
  }

  .nz-map {
    width: 100%;
    max-width: 280px;
    height: auto;
    filter: drop-shadow(0 4px 16px rgba(0,0,0,0.4));
  }

  .region-marker {
    cursor: pointer;
  }

  .region-dot {
    fill: var(--color-surface);
    stroke: var(--color-border);
    stroke-width: 1.5;
    transition: fill 0.2s, r 0.2s, stroke 0.2s;
  }

  .region-marker:hover .region-dot,
  .region-marker.is-selected .region-dot {
    fill: var(--color-accent);
    stroke: var(--color-accent);
  }

  .region-label {
    font-size: 9px;
    fill: var(--color-text-muted);
    font-family: var(--font);
    font-weight: 500;
    pointer-events: none;
    transition: fill 0.2s;
  }

  .region-marker:hover .region-label,
  .region-marker.is-selected .region-label {
    fill: var(--color-text);
  }
</style>
