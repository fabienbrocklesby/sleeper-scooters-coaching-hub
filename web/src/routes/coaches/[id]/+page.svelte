<script lang="ts">
  import type { PageData } from './$types'
  import type { GroupLesson } from '$lib/api.js'
  import TimeSlotPicker from '$lib/components/TimeSlotPicker.svelte'
  import BookingForm from '$lib/components/BookingForm.svelte'
  import GroupLessonCard from '$lib/components/GroupLessonCard.svelte'

  let { data }: { data: PageData } = $props()
  let { coach, slotDays } = $derived(data)

  let activeTab = $state<'private' | 'group'>('private')
  let selectedDate = $state<string | null>(null)
  let selectedSlot = $state<string | null>(null)
  let selectedGroupLesson = $state<GroupLesson | null>(null)
  let showBookingForm = $state(false)

  function handleSlotSelect(date: string, slot: string) {
    selectedDate = date
    selectedSlot = slot || null
    showBookingForm = !!slot
    selectedGroupLesson = null
  }

  function handleGroupJoin(lesson: GroupLesson) {
    selectedGroupLesson = lesson
    showBookingForm = true
    selectedDate = null
    selectedSlot = null
  }

  function resetBooking() {
    showBookingForm = false
    selectedDate = null
    selectedSlot = null
    selectedGroupLesson = null
  }

  function formatSlotDisplay(date: string, slot: string): string {
    const d = new Date(date + 'T12:00:00')
    const dayStr = d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' })
    const [h] = slot.split(':').map(Number)
    const endSlot = `${String(h + 1).padStart(2, '0')}:00`
    return `${dayStr}, ${slot} – ${endSlot}`
  }

  const rateDisplay = $derived(`$${(coach.privateRateNzd / 100).toFixed(0)}/hr`)
</script>

<svelte:head>
  <title>{coach.name} — Sleeper Coaching</title>
</svelte:head>

<div class="coach-page">
  <!-- Back nav -->
  <div class="back-nav">
    <a href="/" class="back-link">← All coaches</a>
  </div>

  <!-- Coach hero -->
  <div class="coach-hero">
    <div class="coach-photo-wrap">
      {#if coach.photoUrl}
        <img src={coach.photoUrl} alt={coach.name} class="coach-photo" />
      {:else}
        <div class="coach-photo-placeholder">{coach.name[0]}</div>
      {/if}
    </div>
    <div class="coach-hero-info">
      <h1>{coach.name}</h1>
      <div class="coach-meta">
        <span>{coach.city}</span>
        {#if coach.instagram}
          <a href="https://instagram.com/{coach.instagram}" target="_blank" rel="noopener" class="ig-link">
            @{coach.instagram}
          </a>
        {/if}
      </div>
      {#if coach.specialties.length > 0}
        <div class="specialties">
          {#each coach.specialties as spec}
            <span class="pill">{spec}</span>
          {/each}
        </div>
      {/if}
      {#if coach.bio}
        <p class="bio">{coach.bio}</p>
      {/if}
      <div class="rate-badge">{rateDisplay} · Private lessons</div>
    </div>
  </div>

  <!-- Booking area -->
  <div class="booking-area">
    <!-- Tab switcher -->
    <div class="tabs">
      <button
        class="tab"
        class:active={activeTab === 'private'}
        onclick={() => { activeTab = 'private'; resetBooking() }}
      >
        Private lesson
      </button>
      <button
        class="tab"
        class:active={activeTab === 'group'}
        onclick={() => { activeTab = 'group'; resetBooking() }}
      >
        Group sessions
        {#if coach.groupLessons?.length > 0}
          <span class="tab-badge">{coach.groupLessons.length}</span>
        {/if}
      </button>
    </div>

    <div class="booking-content">
      {#if activeTab === 'private'}
        {#if showBookingForm && selectedDate && selectedSlot}
          <div class="form-section">
            <button class="back-btn" onclick={resetBooking}>← Change time</button>
            <BookingForm
              coachId={coach.id}
              bookingType="private"
              lessonDate={selectedDate}
              startTime={selectedSlot}
              priceNzd={coach.privateRateNzd}
              coachName={coach.name}
              whenDisplay={formatSlotDisplay(selectedDate, selectedSlot)}
            />
          </div>
        {:else}
          <TimeSlotPicker
            {slotDays}
            {selectedDate}
            {selectedSlot}
            onSelect={handleSlotSelect}
          />
        {/if}

      {:else}
        <!-- Group lessons -->
        {#if showBookingForm && selectedGroupLesson}
          <div class="form-section">
            <button class="back-btn" onclick={resetBooking}>← Back to sessions</button>
            <BookingForm
              coachId={coach.id}
              bookingType="group"
              groupLessonId={selectedGroupLesson.id}
              priceNzd={selectedGroupLesson.priceNzd}
              coachName={coach.name}
              whenDisplay={new Date(selectedGroupLesson.startsAt).toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
            />
          </div>
        {:else if coach.groupLessons && coach.groupLessons.length > 0}
          <div class="lessons-list">
            {#each coach.groupLessons as lesson (lesson.id)}
              <GroupLessonCard {lesson} onJoin={handleGroupJoin} />
            {/each}
          </div>
        {:else}
          <div class="empty-state">
            <p>No group sessions scheduled yet.</p>
            <p>Check back soon, or book a private lesson above.</p>
          </div>
        {/if}
      {/if}
    </div>
  </div>
</div>

<style>
  .coach-page { max-width: 900px; margin: 0 auto; padding: 0 24px 80px; }

  .back-nav { padding: 24px 0 16px; }
  .back-link { font-size: var(--text-sm); color: var(--color-text-muted); transition: color 0.15s; }
  .back-link:hover { color: var(--color-text); }

  .coach-hero {
    display: grid;
    grid-template-columns: 240px 1fr;
    gap: 40px;
    padding: 32px 0 40px;
    border-bottom: 1px solid var(--color-border);
    margin-bottom: 40px;
  }

  .coach-photo-wrap { border-radius: var(--radius-lg); overflow: hidden; aspect-ratio: 3/4; max-height: 320px; }
  .coach-photo { width: 100%; height: 100%; object-fit: cover; }
  .coach-photo-placeholder {
    width: 100%; height: 100%; min-height: 200px;
    display: flex; align-items: center; justify-content: center;
    font-size: 5rem; font-weight: 800; color: var(--color-text-dim);
    background: var(--color-surface-2); border-radius: var(--radius-lg);
  }

  .coach-hero-info { display: flex; flex-direction: column; gap: 12px; padding-top: 8px; }
  .coach-hero-info h1 { font-size: var(--text-2xl); font-weight: 800; letter-spacing: -0.02em; }

  .coach-meta { display: flex; gap: 16px; align-items: center; color: var(--color-text-muted); font-size: var(--text-sm); }
  .ig-link { color: var(--color-accent); }

  .specialties { display: flex; flex-wrap: wrap; gap: 8px; }
  .bio { color: var(--color-text-muted); font-size: var(--text-sm); line-height: 1.7; max-width: 480px; }

  .rate-badge {
    display: inline-block; padding: 6px 14px;
    border: 1px solid var(--color-border); border-radius: 999px;
    font-size: var(--text-sm); font-weight: 600; color: var(--color-text-muted);
    width: fit-content;
  }

  .tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--color-border); margin-bottom: 28px; }

  .tab {
    display: flex; align-items: center; gap: 8px;
    padding: 12px 20px; font-size: var(--text-sm); font-weight: 600;
    color: var(--color-text-muted); border-bottom: 2px solid transparent;
    cursor: pointer; background: none; transition: color 0.15s, border-color 0.15s;
    margin-bottom: -1px;
  }

  .tab:hover { color: var(--color-text); }
  .tab.active { color: var(--color-text); border-bottom-color: var(--color-accent); }

  .tab-badge {
    background: var(--color-accent-dim); color: var(--color-accent);
    border-radius: 999px; padding: 1px 8px; font-size: var(--text-xs); font-weight: 700;
  }

  .form-section { display: flex; flex-direction: column; gap: 20px; max-width: 480px; }
  .back-btn { font-size: var(--text-sm); color: var(--color-text-muted); background: none; cursor: pointer; text-align: left; padding: 0; transition: color 0.15s; }
  .back-btn:hover { color: var(--color-text); }

  .lessons-list { display: flex; flex-direction: column; gap: 12px; }

  .empty-state { padding: 40px 24px; text-align: center; color: var(--color-text-muted); border: 1px dashed var(--color-border); border-radius: var(--radius-lg); }
  .empty-state p + p { margin-top: 8px; font-size: var(--text-sm); }

  @media (max-width: 700px) {
    .coach-hero { grid-template-columns: 1fr; }
    .coach-photo-wrap { max-height: 260px; aspect-ratio: 16/9; }
  }
</style>
