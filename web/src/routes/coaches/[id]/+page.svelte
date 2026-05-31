<script lang="ts">
  import type { PageData } from './$types'
  import type { GroupLesson, Skatepark } from '$lib/api.js'
  import { goto } from '$app/navigation'
  import { api } from '$lib/api.js'
  import TimeSlotPicker from '$lib/components/TimeSlotPicker.svelte'
  import BookingForm from '$lib/components/BookingForm.svelte'
  import GroupLessonCard from '$lib/components/GroupLessonCard.svelte'
  import PublicNav from '$lib/components/PublicNav.svelte'
  import { fade } from 'svelte/transition'

  let { data }: { data: PageData } = $props()
  let { coach, slotDays } = $derived(data)

  let activeTab = $state<'private' | 'group' | 'friend_group'>('private')
  let selectedDate = $state<string | null>(null)
  let selectedSlot = $state<string | null>(null)
  let selectedGroupLesson = $state<GroupLesson | null>(null)
  let showBookingForm = $state(false)
  let showParkPicker = $state(false)
  let selectedPark = $state<Skatepark | null>(null)
  let availableParksForSlot = $state<Skatepark[]>([])

  function handleSlotSelect(date: string, slot: string) {
    selectedDate = date
    selectedSlot = slot || null
    selectedGroupLesson = null
    selectedPark = null
    showParkPicker = false

    if (!slot) { showBookingForm = false; return }

    const dayData = slotDays.find(d => d.date === date)
    const parks = dayData?.availableParks ?? []
    availableParksForSlot = parks

    if (parks.length === 0) {
      showBookingForm = true
      showParkPicker = false
    } else if (parks.length === 1) {
      selectedPark = parks[0]
      showBookingForm = true
      showParkPicker = false
    } else {
      showParkPicker = true
      showBookingForm = false
    }
  }

  function handleGroupJoin(lesson: GroupLesson) {
    selectedGroupLesson = lesson
    showBookingForm = true
    showParkPicker = false
    selectedDate = null
    selectedSlot = null
    selectedPark = null
  }

  function resetBooking() {
    showBookingForm = false
    showParkPicker = false
    selectedDate = null
    selectedSlot = null
    selectedGroupLesson = null
    selectedPark = null
    availableParksForSlot = []
  }

  function formatSlotDisplay(date: string, slot: string): string {
    const d = new Date(date + 'T12:00:00')
    const dayStr = d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' })
    const [h] = slot.split(':').map(Number)
    const endSlot = `${String(h + 1).padStart(2, '0')}:00`
    return `${dayStr}, ${slot} to ${endSlot}`
  }

  let fgSelectedDate = $state<string | null>(null)
  let fgSelectedSlot = $state<string | null>(null)
  let fgSelectedPark = $state<Skatepark | null>(null)
  let fgAvailableParks = $state<Skatepark[]>([])
  let fgShowParkPicker = $state(false)
  let fgShowForm = $state(false)
  let fgAttendeeName = $state('')
  let fgIsAdult = $state(true)
  let fgAttendeeEmail = $state('')
  let fgGuardianName = $state('')
  let fgGuardianEmail = $state('')
  let fgGuardianPhone = $state('')
  let fgAttendeeAge = $state('')
  let fgNotes = $state('')
  let fgLoading = $state(false)
  let fgError = $state<string | null>(null)

  function handleFgSlotSelect(date: string, slot: string) {
    fgSelectedDate = date
    fgSelectedSlot = slot || null
    fgSelectedPark = null
    fgShowParkPicker = false
    fgShowForm = false
    fgError = null
    if (!slot) return
    const dayData = slotDays.find(d => d.date === date)
    const parks = dayData?.availableParks ?? []
    fgAvailableParks = parks
    if (parks.length <= 1) {
      fgSelectedPark = parks[0] ?? null
      fgShowForm = true
    } else {
      fgShowParkPicker = true
    }
  }

  function resetFgBooking() {
    fgSelectedDate = null
    fgSelectedSlot = null
    fgSelectedPark = null
    fgAvailableParks = []
    fgShowParkPicker = false
    fgShowForm = false
    fgError = null
    fgAttendeeName = ''
    fgIsAdult = true
    fgAttendeeEmail = ''
    fgGuardianName = ''
    fgGuardianEmail = ''
    fgGuardianPhone = ''
    fgAttendeeAge = ''
    fgNotes = ''
  }

  async function submitFriendGroupRequest() {
    if (!fgSelectedDate || !fgSelectedSlot || !fgAttendeeName) return
    if (fgIsAdult && !fgAttendeeEmail) return
    if (!fgIsAdult && (!fgGuardianName || !fgGuardianEmail || !fgGuardianPhone || !fgAttendeeAge)) return
    fgLoading = true
    fgError = null
    try {
      const result = await api.createFriendGroupRequest({
        coachId: coach.id,
        skateparkId: fgSelectedPark?.id ?? undefined,
        preferredDate: fgSelectedDate,
        preferredTime: fgSelectedSlot,
        parentName: fgIsAdult ? fgAttendeeName : fgGuardianName,
        parentEmail: fgIsAdult ? fgAttendeeEmail : fgGuardianEmail,
        parentPhone: fgIsAdult ? undefined : (fgGuardianPhone || undefined),
        childName: fgAttendeeName,
        childAge: fgIsAdult ? undefined : (fgAttendeeAge ? parseInt(fgAttendeeAge, 10) : undefined),
        notes: fgNotes || undefined
      })
      goto(`/request/${result.shareCode}/manage?token=${result.manageToken}`)
    } catch (err) {
      fgError = err instanceof Error ? err.message : 'Failed to submit request. Please try again.'
    } finally {
      fgLoading = false
    }
  }

  const rateDisplay = $derived(`$${(coach.privateRateNzd / 100).toFixed(0)}/hr`)
</script>

<svelte:head>
  <title>{coach.name} | Sleeper Coaching</title>
</svelte:head>

<PublicNav />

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
      {#if coach.isSponsored}
        <div class="sponsored-badge">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="badge-icon">
            <path d="M8 2L9.5 6H14l-3.7 2.7 1.4 4.3L8 10.4l-3.7 2.6 1.4-4.3L2 6h4.5z"/>
          </svg>
          Sleeper Sponsored Rider
        </div>
      {/if}
      <div class="coach-meta">
        <span>{coach.city}</span>
        {#if coach.instagram}
          <a href="https://instagram.com/{coach.instagram}" target="_blank" rel="noopener noreferrer" class="ig-link">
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
      {#if coach.skateparks && coach.skateparks.length > 0}
        <div class="parks-list">
          {#each coach.skateparks as park (park.id)}
            <span class="park-pill">{park.name}</span>
          {/each}
        </div>
      {/if}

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
      <button
        class="tab"
        class:active={activeTab === 'friend_group'}
        onclick={() => { activeTab = 'friend_group'; resetBooking(); resetFgBooking() }}
      >
        Friend Group
      </button>
    </div>

    <div class="booking-content">
      {#if activeTab === 'private'}
        <div in:fade={{ duration: 160 }}>
        {#if showParkPicker && selectedDate && selectedSlot}
          <div class="form-section">
            <button class="back-btn" onclick={() => { showParkPicker = false; selectedSlot = null; selectedDate = null }}>← Change time</button>
            <h3 style="font-size: var(--text-base); font-weight: 700; margin: 16px 0 12px;">Choose a skatepark</h3>
            <div class="park-list">
              {#each availableParksForSlot as park (park.id)}
                <button
                  class="park-option"
                  onclick={() => { selectedPark = park; showParkPicker = false; showBookingForm = true }}
                >
                  <span class="park-option-name">{park.name}</span>
                </button>
              {/each}
            </div>
          </div>
        {:else if showBookingForm && selectedDate && selectedSlot}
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
              skateparkId={selectedPark?.id}
              skateparkName={selectedPark?.name}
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
        </div>

      {:else if activeTab === 'group'}
        <div in:fade={{ duration: 160 }}>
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
        </div>

      {:else}
        <div in:fade={{ duration: 160 }}>
        <!-- Friend Group tab -->
        {#if fgShowParkPicker && fgSelectedDate && fgSelectedSlot}
          <div class="form-section">
            <button class="back-btn" onclick={() => { fgShowParkPicker = false; fgSelectedSlot = null; fgSelectedDate = null }}>← Change time</button>
            <h3 style="font-size: var(--text-base); font-weight: 700; margin: 16px 0 12px;">Choose a skatepark</h3>
            <div class="park-list">
              {#each fgAvailableParks as park (park.id)}
                <button
                  class="park-option"
                  onclick={() => { fgSelectedPark = park; fgShowParkPicker = false; fgShowForm = true }}
                >
                  <span class="park-option-name">{park.name}</span>
                </button>
              {/each}
            </div>
          </div>
        {:else if fgShowForm && fgSelectedDate && fgSelectedSlot}
          {@const d = new Date(fgSelectedDate + 'T12:00:00')}
          {@const dayStr = d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' })}
          {@const [fgH] = fgSelectedSlot.split(':').map(Number)}
          {@const fgEndSlot = `${String(fgH + 1).padStart(2, '0')}:00`}
          <div class="form-section">
            <button class="back-btn" onclick={resetFgBooking}>← Change time</button>
            <div class="fg-summary">
              <div class="fg-when">{dayStr}, {fgSelectedSlot} to {fgEndSlot}</div>
              {#if fgSelectedPark}<div class="fg-park">{fgSelectedPark.name}</div>{/if}
            </div>
            <p class="fg-hint">Fill in your details. You'll get a shareable link so your friends can sign up too. Once enough people are in, the coach will review and approve.</p>
            {#if fgError}
              <div class="alert alert-error" style="margin-bottom: 16px;">{fgError}</div>
            {/if}
            <div class="fg-form">
              <div class="field">
                <label class="label" for="fg-attendee-name">Full name</label>
                <input id="fg-attendee-name" type="text" bind:value={fgAttendeeName} required placeholder="Alex Smith" />
              </div>

              <div class="field age-check-field">
                <label class="toggle-label">
                  <input type="checkbox" bind:checked={fgIsAdult} />
                  <span>I'm 18 or over</span>
                </label>
              </div>

              {#if fgIsAdult}
                <div class="field">
                  <label class="label" for="fg-attendee-email">Your email</label>
                  <input id="fg-attendee-email" type="email" bind:value={fgAttendeeEmail} required placeholder="alex@example.com" />
                </div>
              {:else}
                <div class="minor-section">
                  <div class="minor-section-label">Guardian details</div>
                  <div class="field">
                    <label class="label" for="fg-guardian-name">Guardian's full name</label>
                    <input id="fg-guardian-name" type="text" bind:value={fgGuardianName} required placeholder="Jane Smith" />
                  </div>
                  <div class="field">
                    <label class="label" for="fg-guardian-email">Guardian's email</label>
                    <input id="fg-guardian-email" type="email" bind:value={fgGuardianEmail} required placeholder="jane@example.com" />
                  </div>
                  <div class="field">
                    <label class="label" for="fg-guardian-phone">Guardian's phone</label>
                    <input id="fg-guardian-phone" type="tel" bind:value={fgGuardianPhone} required placeholder="021 123 4567" />
                  </div>
                  <div class="field">
                    <label class="label" for="fg-attendee-age">Your age</label>
                    <input id="fg-attendee-age" type="number" bind:value={fgAttendeeAge} required min="3" max="17" placeholder="14" />
                  </div>
                </div>
              {/if}

              <div class="field">
                <label class="label" for="fg-notes">Notes (optional)</label>
                <textarea id="fg-notes" rows="2" bind:value={fgNotes} placeholder="Anything the coach should know..."></textarea>
              </div>
              <button
                class="btn btn-primary"
                onclick={submitFriendGroupRequest}
                disabled={fgLoading || !fgAttendeeName || (fgIsAdult ? !fgAttendeeEmail : (!fgGuardianName || !fgGuardianEmail || !fgGuardianPhone || !fgAttendeeAge))}
              >
                {fgLoading ? 'Submitting...' : 'Create request & get share link'}
              </button>
            </div>
          </div>
        {:else}
          <div class="fg-intro">
            <p class="fg-intro-text">Select a time slot to request a friend group session. You'll get a shareable link to send to other parents.</p>
            <TimeSlotPicker
              {slotDays}
              selectedDate={fgSelectedDate}
              selectedSlot={fgSelectedSlot}
              onSelect={handleFgSlotSelect}
            />
          </div>
        {/if}
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .coach-page { max-width: 900px; margin: 0 auto; padding: 64px 24px 80px; }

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

  .sponsored-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border-radius: 999px;
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    background: var(--color-accent-dim);
    color: var(--color-accent);
    border: 1px solid rgba(192, 57, 43, 0.25);
    width: fit-content;
  }

  .badge-icon {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
    fill: var(--color-accent);
    stroke: none;
  }

  .coach-meta { display: flex; gap: 16px; align-items: center; color: var(--color-text-muted); font-size: var(--text-sm); }
  .ig-link { color: var(--color-accent); }

  .specialties { display: flex; flex-wrap: wrap; gap: 8px; }
  .bio { color: var(--color-text-muted); font-size: var(--text-sm); line-height: 1.7; max-width: 480px; }

  .rate-badge {
    display: inline-block; padding: 6px 14px;
    border: 1px solid var(--color-accent); border-radius: 999px;
    font-size: var(--text-sm); font-weight: 600; color: var(--color-accent);
    width: fit-content;
    background: var(--color-accent-dim);
  }

  .parks-list { display: flex; flex-wrap: wrap; gap: 6px; }
  .park-pill {
    padding: 3px 10px; border: 1px solid var(--color-border); border-radius: 999px;
    font-size: var(--text-xs); color: var(--color-text-muted);
  }

  .tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--color-border); margin-bottom: 28px; }

  .tab {
    display: flex; align-items: center; gap: 8px;
    padding: 12px 20px; font-size: var(--text-sm); font-weight: 600;
    color: var(--color-text-muted); border-bottom: 2px solid transparent;
    cursor: pointer; background: none;
    transition:
      color var(--dur-fast) ease,
      border-color var(--dur-fast) ease,
      opacity 80ms ease;
    margin-bottom: -1px;
  }

  .tab:hover { color: var(--color-text); }
  .tab:active { opacity: 0.6; transition-duration: 40ms; }
  .tab.active { color: var(--color-text); border-bottom-color: var(--color-accent); }

  .tab-badge {
    background: var(--color-accent-dim); color: var(--color-accent);
    border-radius: 999px; padding: 1px 8px; font-size: var(--text-xs); font-weight: 700;
  }

  .form-section { display: flex; flex-direction: column; gap: 20px; max-width: 480px; }
  .back-btn { font-size: var(--text-sm); color: var(--color-text-muted); background: none; cursor: pointer; text-align: left; padding: 0; transition: color 0.15s; }
  .back-btn:hover { color: var(--color-text); }

  .park-list { display: flex; flex-direction: column; gap: 8px; }
  .park-option {
    display: flex; flex-direction: column; align-items: flex-start;
    padding: 14px 16px; border: 1px solid var(--color-border);
    border-radius: var(--radius); background: var(--color-surface);
    cursor: pointer;
    text-align: left; width: 100%;
    transition:
      transform 250ms var(--ease-standard),
      box-shadow 250ms var(--ease-standard),
      border-color 150ms ease,
      background-color 150ms ease;
  }
  .park-option:hover {
    border-color: rgba(192, 57, 43, 0.45);
    background: var(--color-surface-2);
    transform: translateY(-2px);
    box-shadow: var(--shadow-card-lift-active);
  }
  .park-option:active {
    transform: scale(0.98);
    transition-duration: 80ms;
  }
  .park-option-name { font-weight: 600; font-size: var(--text-sm); color: var(--color-text); }

  .lessons-list { display: flex; flex-direction: column; gap: 12px; }

  .empty-state { padding: 40px 24px; text-align: center; color: var(--color-text-muted); border: 1px dashed var(--color-border); border-radius: var(--radius-lg); }
  .empty-state p + p { margin-top: 8px; font-size: var(--text-sm); }

  @media (max-width: 700px) {
    .coach-hero { grid-template-columns: 1fr; }
    .coach-photo-wrap { max-height: 260px; aspect-ratio: 16/9; }
  }

  .fg-summary { margin-bottom: 12px; }
  .fg-when { font-weight: 700; font-size: var(--text-sm); }
  .fg-park { font-size: var(--text-sm); color: var(--color-text-muted); margin-top: 2px; }
  .fg-hint {
    font-size: var(--text-sm); color: var(--color-text-muted);
    margin-bottom: 20px; line-height: 1.6;
    padding: 12px 16px; background: var(--color-surface-2);
    border-radius: var(--radius-sm); border: 1px solid var(--color-border);
  }
  .fg-form { display: flex; flex-direction: column; gap: 0; }
  .fg-intro-text { font-size: var(--text-sm); color: var(--color-text-muted); margin-bottom: 20px; }

  .age-check-field { margin-bottom: 12px; }
  .toggle-label {
    display: flex; align-items: center; gap: 10px;
    cursor: pointer; font-size: var(--text-sm); color: var(--color-text-muted);
  }
  .minor-section {
    background: var(--color-surface-2); border: 1px solid var(--color-border);
    border-radius: var(--radius); padding: 16px; margin-bottom: 4px;
  }
  .minor-section-label {
    font-size: var(--text-xs); font-weight: 700; letter-spacing: 0.1em;
    text-transform: uppercase; color: var(--color-text-dim); margin-bottom: 16px;
  }
</style>
