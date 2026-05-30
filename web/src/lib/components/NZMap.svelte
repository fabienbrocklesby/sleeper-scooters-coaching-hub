<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import { findNearestCoaches, NZ_CITY_COORDS } from '$lib/geo.js'
  import type { Coach } from '$lib/api.js'

  interface Props {
    coaches: Coach[]
    onFilter: (coaches: Coach[] | null) => void
  }

  let { coaches, onFilter }: Props = $props()

  // Markers are placed once at mount; coaches prop is not reactive post-mount.
  // If dynamic coach reloading is added later, rebuild markers in a $effect.
  const FILTER_RADIUS_KM = 80

  let mapEl: HTMLDivElement
  let leafletMap: any
  let clickCircle: any
  let isFiltered = $state(false)

  onMount(async () => {
    const L = (await import('leaflet')).default

    leafletMap = L.map(mapEl, {
      center: [-41.2, 172.5],
      zoom: 5,
      scrollWheelZoom: true,
      minZoom: 4,
      maxZoom: 14,
      maxBounds: [[-52, 160], [-33, 185]],
    })

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(leafletMap)

    const makeIcon = (name: string, city: string) =>
      L.divIcon({
        className: '',
        html: `<div class="coach-pin" title="${name} — ${city}"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
        popupAnchor: [0, -12],
      })

    coaches.forEach(coach => {
      let lat = coach.latitude
      let lng = coach.longitude
      if (lat == null || lng == null) {
        const fallback = NZ_CITY_COORDS[coach.city]
        if (!fallback) return
        ;[lat, lng] = fallback
      }
      L.marker([lat, lng], { icon: makeIcon(coach.name, coach.city) })
        .bindTooltip(
          `<strong>${coach.name}</strong><span>${coach.city}</span>`,
          { direction: 'top', offset: [0, -12], className: 'map-tooltip' }
        )
        .on('click', (e: any) => {
          L.DomEvent.stopPropagation(e)
          if (clickCircle) { clickCircle.remove(); clickCircle = null }
          isFiltered = true
          onFilter([coach])
        })
        .addTo(leafletMap)
    })

    leafletMap.on('click', (e: any) => {
      const { lat, lng } = e.latlng
      if (clickCircle) { clickCircle.remove(); clickCircle = null }

      // Start circle at radius 1, animate to full radius
      clickCircle = L.circle([lat, lng], {
        radius: 1,
        color: '#C0392B',
        fillColor: '#C0392B',
        fillOpacity: 0,
        weight: 1.5,
        dashArray: '5 5',
      }).addTo(leafletMap)

      const targetRadius = FILTER_RADIUS_KM * 1000
      const duration = 650
      const startTime = performance.now()

      function animateCircle(now: number) {
        if (!clickCircle) return
        const progress = Math.min((now - startTime) / duration, 1)
        // ease-out expo
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
        clickCircle.setRadius(targetRadius * eased)
        clickCircle.setStyle({ fillOpacity: 0.07 * eased })
        if (progress < 1) requestAnimationFrame(animateCircle)
      }
      requestAnimationFrame(animateCircle)

      isFiltered = true
      const nearest = findNearestCoaches(lat, lng, coaches, FILTER_RADIUS_KM)
      onFilter(nearest)
    })
  })

  onDestroy(() => {
    if (leafletMap) leafletMap.remove()
  })

  function clearFilter() {
    if (clickCircle) { clickCircle.remove(); clickCircle = null }
    isFiltered = false
    onFilter(null)
  }
</script>

<svelte:head>
  <link
    rel="stylesheet"
    href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
    crossorigin=""
  />
</svelte:head>

<div class="map-wrap">
  <div bind:this={mapEl} class="map-el"></div>
  {#if isFiltered}
    <button class="clear-btn" onclick={clearFilter}>
      Clear selection
    </button>
  {/if}
</div>

<style>
  .map-wrap {
    position: relative;
    border-radius: var(--radius-lg);
    overflow: hidden;
    border: 1px solid var(--color-border);
  }

  .map-el {
    height: 500px;
    width: 100%;
  }

  .clear-btn {
    position: absolute;
    bottom: 16px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1000;
    background: rgba(20, 20, 20, 0.85);
    color: var(--color-text-muted);
    border: 1px solid var(--color-border);
    border-radius: 999px;
    padding: 8px 20px;
    font-size: var(--text-sm);
    font-family: var(--font);
    cursor: pointer;
    backdrop-filter: blur(8px);
    transition: color 0.15s, border-color 0.15s;
    white-space: nowrap;
  }

  .clear-btn:hover {
    color: var(--color-text);
    border-color: var(--color-text-muted);
  }

  :global(.leaflet-control-zoom) {
    border: 1px solid #2a2a2a !important;
    border-radius: 8px !important;
    overflow: hidden;
  }

  :global(.leaflet-control-zoom a) {
    background: #141414 !important;
    color: #f0f0f0 !important;
    border-color: #2a2a2a !important;
    line-height: 28px !important;
    width: 28px !important;
    height: 28px !important;
    font-size: 16px !important;
  }

  :global(.leaflet-control-zoom a:hover) {
    background: #1c1c1c !important;
    color: #FF4D00 !important;
  }

  :global(.leaflet-control-attribution) {
    background: rgba(0, 0, 0, 0.55) !important;
    color: #484848 !important;
    font-size: 10px !important;
  }

  :global(.leaflet-control-attribution a) {
    color: #555 !important;
  }

  :global(.coach-pin) {
    width: 14px;
    height: 14px;
    background: #C0392B;
    border-radius: 50%;
    border: 2.5px solid #fff;
    box-shadow: 0 0 0 3px rgba(192, 57, 43, 0.3), 0 2px 8px rgba(0, 0, 0, 0.6);
    cursor: pointer;
    transition: transform 150ms var(--ease-standard), box-shadow 150ms ease;
  }

  :global(.coach-pin:hover) {
    transform: scale(1.45);
    box-shadow: 0 0 0 5px rgba(192, 57, 43, 0.2), 0 4px 12px rgba(0, 0, 0, 0.7);
  }

  :global(.map-tooltip.leaflet-tooltip) {
    background: #141414 !important;
    border: 1px solid #2a2a2a !important;
    border-radius: 8px !important;
    color: #f0f0f0 !important;
    padding: 8px 12px !important;
    font-family: Inter, system-ui, sans-serif !important;
    font-size: 13px !important;
    box-shadow: 0 4px 24px rgba(0,0,0,0.5) !important;
    line-height: 1.4;
  }

  :global(.map-tooltip.leaflet-tooltip strong) {
    display: block;
    font-weight: 700;
  }

  :global(.map-tooltip.leaflet-tooltip span) {
    display: block;
    font-size: 11px;
    color: #808080;
    margin-top: 2px;
  }

  :global(.map-tooltip.leaflet-tooltip-top::before) {
    display: none !important;
  }
</style>
