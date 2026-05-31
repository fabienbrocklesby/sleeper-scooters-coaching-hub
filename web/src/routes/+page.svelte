<script lang="ts">
  import { onMount } from 'svelte'
  import PublicNav from '$lib/components/PublicNav.svelte'
  import { reveal } from '$lib/actions/reveal.js'

  let tickerTrack: HTMLDivElement

  onMount(() => {
    if (tickerTrack) {
      tickerTrack.innerHTML = tickerTrack.innerHTML + tickerTrack.innerHTML
    }
  })
</script>

<svelte:head>
  <title>Sleeper Coaching: Train with NZ's best riders</title>
  <meta name="description" content="Aotearoa's first pro scooter coaching platform. Coached by NZ's best riders. Private sessions, group sessions, or book it out for your crew." />
</svelte:head>

<PublicNav />

<div class="page">

  <!-- Hero -->
  <section class="hero">
    <div class="hero-bg" aria-hidden="true">
      <img src="/photo-hero.jpeg" alt="" class="hero-photo" />
      <div class="hero-overlay"></div>
    </div>
    <div class="hero-inner">
      <div class="hero-badge">SLEEPER COACHING · AOTEAROA NZ</div>
      <h1>Coached by NZ's<br />best riders.</h1>
      <p class="hero-sub">
        Private sessions, group sessions, or lock in a session for your crew. All over Aotearoa.
      </p>
      <div class="hero-actions">
        <a href="/coaches" class="btn hero-cta">Find a coach near you</a>
        <a href="/about" class="btn hero-secondary">Learn more</a>
      </div>
      <div class="trust-strip">
        <span>Nationally ranked riders</span>
        <span class="dot" aria-hidden="true">·</span>
        <span>World Championship experience</span>
        <span class="dot" aria-hidden="true">·</span>
        <span>Overseas competitors</span>
      </div>
    </div>
  </section>

  <!-- Ticker -->
  <div class="ticker-wrap" aria-hidden="true">
    <div class="ticker-track" bind:this={tickerTrack}>
      <span class="ticker-item">SLEEPER ATHLETES</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">FRS NATIONALS</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">WORLDSKATE WORLD CHAMPS</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">AOTEAROA NZ</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">THE REAL SCENE</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">RIDE THE DREAM</span>
      <span class="ticker-sep">·</span>
    </div>
  </div>

  <!-- Statement -->
  <section class="statement-section">
    <div class="statement-inner" use:reveal>
      <div class="overline">SLEEPER COACHING</div>
      <p class="statement-quote">
        Not just any rider<br />gets to coach here.
      </p>
      <p class="statement-body">
        Coaches here are Sleeper's own sponsored riders, plus a small group of fully vetted athletes who made it through a proper application. Nationally ranked, internationally experienced, and capable of progressing your riding at any level. We turn plenty of people away.
      </p>
    </div>
  </section>

  <!-- Session types -->
  <section class="sessions-section">
    <div class="container">
      <div class="sessions-header" use:reveal>
        <div class="overline">HOW IT WORKS</div>
        <h2 class="sessions-title">Pick your session.</h2>
      </div>
      <div class="sessions-grid">
        <div class="session-card" use:reveal={{ delay: 0 }}>
          <div class="session-tag">Private</div>
          <h3>Just you and your coach.</h3>
          <p>One on one at your local park. Your tricks, your goals, your pace. The fastest way to actually get better.</p>
          <a href="/coaches" class="session-link">
            Book a private session
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="link-arrow">
              <path d="M3 8h10M9 4l4 4-4 4"/>
            </svg>
          </a>
        </div>
        <div class="session-card" use:reveal={{ delay: 100 }}>
          <div class="session-tag session-tag-group">Group</div>
          <h3>A few spots, a proper session.</h3>
          <p>Small groups up to 8 riders. Learn alongside others, get coached on the same runs, see what actually works.</p>
          <a href="/coaches" class="session-link">
            Find group sessions
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="link-arrow">
              <path d="M3 8h10M9 4l4 4-4 4"/>
            </svg>
          </a>
        </div>
        <div class="session-card session-card-crew" use:reveal={{ delay: 200 }}>
          <div class="session-tag session-tag-crew">Friend group</div>
          <h3>Your crew, your session.</h3>
          <p>Lock in a spot, share a link with your mates, everyone pays separately. You all show up together.</p>
          <a href="/coaches" class="session-link session-link-crew">
            Book for your crew
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="link-arrow">
              <path d="M3 8h10M9 4l4 4-4 4"/>
            </svg>
          </a>
        </div>
      </div>
    </div>
  </section>

  <!-- Steps -->
  <section class="how-section">
    <div class="container">
      <h2 class="section-title" use:reveal>Three steps.</h2>
      <div class="how-steps">
        <div class="how-step" use:reveal={{ delay: 0 }}>
          <div class="step-num">01</div>
          <h3>Find a coach near you</h3>
          <p>Pick your city or region and see which Sleeper riders are coaching in your area.</p>
        </div>
        <div class="how-connector" aria-hidden="true"></div>
        <div class="how-step" use:reveal={{ delay: 150 }}>
          <div class="step-num">02</div>
          <h3>Choose your session</h3>
          <p>Private, group, or friend group. Pick a time that works and confirm your spot.</p>
        </div>
        <div class="how-connector" aria-hidden="true"></div>
        <div class="how-step" use:reveal={{ delay: 300 }}>
          <div class="step-num">03</div>
          <h3>Show up and ride</h3>
          <p>Coach confirms, you get the details. Just show up at the park and ride.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Photo mosaic -->
  <section class="photos-section">
    <div class="container">
      <div class="photos-header" use:reveal>
        <div class="overline">THE SCENE</div>
        <h2>Real parks. Real riders.<br />All over Aotearoa.</h2>
      </div>
      <div class="photos-grid">
        <div class="photo-main" use:reveal={{ delay: 0 }}>
          <img src="/photo-session.jpeg" alt="Riders at a NZ skatepark" loading="lazy" />
        </div>
        <div class="photo-stack">
          <div class="photo-card" use:reveal={{ delay: 80 }}>
            <img src="/photo-deck.jpeg" alt="Sleeper scooter at golden hour" loading="lazy" />
          </div>
          <div class="photo-card" use:reveal={{ delay: 160 }}>
            <img src="/photo-crew.jpeg" alt="Crew at NZ skatepark" loading="lazy" />
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Bigger picture -->
  <section class="future-section">
    <div class="container">
      <div class="future-inner" use:reveal>
        <div class="overline">JUST THE START</div>
        <h2>Coaching first.<br />Everything else next.</h2>
        <p>
          Sleeper Coaching is part of something bigger for NZ scootering. Events, competitions, training camps. We're building the infrastructure for this scene to grow properly. If you're booking now, you're in early. That matters.
        </p>
        <a href="/about" class="btn btn-outline future-link">Learn what's coming</a>
      </div>
    </div>
  </section>

  <!-- Products cross-link -->
  <section class="products-section">
    <div class="container">
      <div class="products-inner" use:reveal>
        <div class="products-text">
          <div class="overline">SLEEPER SCOOTERS</div>
          <h2>Ride Sleeper.<br />Train Sleeper.</h2>
          <p>
            Two decks, parts, and a lot more in the works. The Holey Moley V2 and the Bullet 5 Wide are the flagships right now. Designed and tested by the same people coaching here.
          </p>
          <a href="https://sleeperscooters.co.nz" target="_blank" rel="noopener" class="products-browse">
            Visit sleeperscooters.co.nz
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 3H3a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-3"/>
              <path d="M10 2h4v4"/>
              <path d="M14 2 8 8"/>
            </svg>
          </a>
        </div>
        <div class="deck-cards">
          <a href="https://sleeperscooters.co.nz/products/sleeper-v2-4-5-wide-pre-order-special" target="_blank" rel="noopener" class="deck-card">
            <div class="deck-info">
              <div class="deck-name">Holey Moley V2</div>
              <div class="deck-sub">4.5" · Park and hybrid</div>
            </div>
            <div class="deck-price">$249</div>
            <span class="deck-arrow" aria-hidden="true">→</span>
          </a>
          <a href="https://sleeperscooters.co.nz/products/bullet-5-wide-deck-pre-order-special" target="_blank" rel="noopener" class="deck-card">
            <div class="deck-info">
              <div class="deck-name">Bullet 5 Wide</div>
              <div class="deck-sub">5" · Park speed and swing</div>
            </div>
            <div class="deck-price">$349</div>
            <span class="deck-arrow" aria-hidden="true">→</span>
          </a>
          <a href="https://sleeperscooters.co.nz/collections/all" target="_blank" rel="noopener" class="deck-card deck-card-ghost">
            <div class="deck-info">
              <div class="deck-name">Parts and more</div>
              <div class="deck-sub">All products</div>
            </div>
            <span class="deck-arrow" aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  </section>

  <!-- Final CTA -->
  <section class="cta-section">
    <div class="cta-inner" use:reveal>
      <h2>Ready to actually get better?</h2>
      <p>Sessions available across Aotearoa. Find a coach near you today.</p>
      <a href="/coaches" class="btn-cta">Find a coach near you</a>
      <div class="cta-cities">Nelson · Auckland · Wellington · Christchurch · Dunedin · More cities coming</div>
    </div>
  </section>

</div>

<style>
  .page {
    min-height: 100vh;
  }

  /* ---- Hero ---- */
  .hero {
    position: relative;
    min-height: 100vh;
    display: flex;
    align-items: center;
  }

  .hero-bg {
    position: absolute;
    inset: 0;
    overflow: hidden;
  }

  .hero-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 30%;
    transform: scale(1.04);
    transition: transform 10s ease;
    outline: none;
  }

  .hero:hover .hero-photo {
    transform: scale(1.0);
  }

  .hero-overlay {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(to bottom, rgba(10,10,10,0.3) 0%, rgba(10,10,10,0.55) 50%, rgba(10,10,10,0.92) 100%),
      linear-gradient(to right, rgba(10,10,10,0.4) 0%, transparent 60%);
  }

  .hero-inner {
    position: relative;
    z-index: 1;
    max-width: 760px;
    margin: 0 auto;
    padding: 140px 24px 100px;
    text-align: center;
  }

  @keyframes hero-rise {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .hero-badge {
    display: inline-flex;
    align-items: center;
    padding: 5px 16px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 999px;
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.85);
    margin-bottom: 36px;
    background: rgba(255, 255, 255, 0.07);
    animation: hero-rise 600ms cubic-bezier(0.19, 1, 0.22, 1) 80ms both;
  }

  .hero h1 {
    font-size: clamp(3rem, 9vw, 6rem);
    font-weight: 900;
    line-height: 1.0;
    letter-spacing: -0.04em;
    margin-bottom: 28px;
    color: #fff;
    text-shadow: 0 2px 40px rgba(0,0,0,0.5);
    animation: hero-rise 700ms cubic-bezier(0.19, 1, 0.22, 1) 200ms both;
  }

  .hero-sub {
    font-size: var(--text-lg);
    color: rgba(255, 255, 255, 0.8);
    max-width: 500px;
    margin: 0 auto 40px;
    line-height: 1.7;
    animation: hero-rise 600ms cubic-bezier(0.19, 1, 0.22, 1) 360ms both;
  }

  .hero-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    flex-wrap: wrap;
    animation: hero-rise 550ms cubic-bezier(0.19, 1, 0.22, 1) 480ms both;
  }

  .hero-cta {
    background: var(--color-accent);
    color: #fff;
    font-size: var(--text-base);
    font-weight: 700;
    padding: 16px 40px;
    border-radius: var(--radius);
    border: none;
    cursor: pointer;
    transition:
      background-color var(--dur-fast) ease,
      transform var(--dur-base) var(--ease-standard),
      box-shadow var(--dur-base) ease;
    box-shadow: 0 4px 20px rgba(192, 57, 43, 0.45);
    text-decoration: none;
    display: inline-flex;
    align-items: center;
  }

  .hero-cta:hover {
    background: var(--color-accent-hover);
    transform: translateY(-2px);
    box-shadow: 0 8px 32px rgba(192, 57, 43, 0.55);
  }

  .hero-cta:active {
    transform: scale(0.96);
    box-shadow: none;
    transition-duration: 80ms;
  }

  .hero-secondary {
    background: transparent;
    color: rgba(255, 255, 255, 0.85);
    font-size: var(--text-base);
    font-weight: 600;
    padding: 16px 28px;
    border-radius: var(--radius);
    border: 1px solid rgba(255, 255, 255, 0.25);
    cursor: pointer;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    transition:
      border-color var(--dur-fast) ease,
      background-color var(--dur-fast) ease,
      color var(--dur-fast) ease,
      transform var(--dur-base) var(--ease-standard);
  }

  .hero-secondary:hover {
    border-color: rgba(255, 255, 255, 0.45);
    background: rgba(255, 255, 255, 0.08);
    color: #fff;
    transform: translateY(-1px);
  }

  .hero-secondary:active {
    transform: scale(0.96);
    transition-duration: 80ms;
  }

  .trust-strip {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 36px;
    font-size: var(--text-sm);
    color: rgba(255, 255, 255, 0.45);
    animation: hero-rise 500ms cubic-bezier(0.19, 1, 0.22, 1) 580ms both;
  }

  .dot { color: rgba(255, 255, 255, 0.2); }

  /* ---- Ticker ---- */
  .ticker-wrap {
    overflow: hidden;
    border-top: 1px solid var(--color-border);
    border-bottom: 1px solid var(--color-border);
    background: var(--color-surface);
    padding: 14px 0;
  }

  @keyframes ticker-scroll {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
  }

  .ticker-track {
    display: inline-flex;
    align-items: center;
    gap: 28px;
    white-space: nowrap;
    will-change: transform;
    animation: ticker-scroll 34s linear infinite;
  }

  .ticker-item {
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-text-dim);
    flex-shrink: 0;
  }

  .ticker-sep {
    color: var(--color-accent);
    font-size: var(--text-xs);
    opacity: 0.5;
    flex-shrink: 0;
  }

  /* ---- Statement ---- */
  .statement-section {
    padding: 120px 24px;
    border-bottom: 1px solid var(--color-border);
  }

  .statement-inner {
    max-width: 720px;
    margin: 0 auto;
    text-align: center;
  }

  .overline {
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-accent);
    margin-bottom: 28px;
  }

  .statement-quote {
    font-size: clamp(1.8rem, 4.5vw, 3rem);
    font-weight: 900;
    line-height: 1.1;
    letter-spacing: -0.04em;
    color: var(--color-text);
    margin-bottom: 28px;
  }

  .statement-body {
    font-size: var(--text-base);
    color: var(--color-text-muted);
    line-height: 1.75;
    max-width: 560px;
    margin: 0 auto;
  }

  /* ---- Session types ---- */
  .sessions-section {
    padding: 80px 0 100px;
    border-bottom: 1px solid var(--color-border);
  }

  .container {
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 24px;
  }

  .sessions-header {
    margin-bottom: 48px;
  }

  .sessions-title {
    font-size: clamp(1.8rem, 4vw, 2.6rem);
    font-weight: 900;
    letter-spacing: -0.03em;
    color: var(--color-text);
    margin-top: 4px;
  }

  .sessions-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
  }

  .session-card {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: 32px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    /* Explicit transitions — every property named */
    transition:
      transform 300ms cubic-bezier(0.4, 0, 0.2, 1),
      box-shadow 300ms cubic-bezier(0.4, 0, 0.2, 1),
      border-color 200ms ease,
      background-color 200ms ease;
  }

  .session-card:hover {
    transform: translateY(-6px);
    box-shadow:
      0 16px 48px rgba(0, 0, 0, 0.5),
      0 4px 16px rgba(0, 0, 0, 0.3);
    border-color: rgba(192, 57, 43, 0.4);
    background: var(--color-surface-2);
  }

  .session-card:hover .session-link {
    color: var(--color-accent);
  }

  .session-card:hover .link-arrow {
    transform: translateX(4px);
  }

  .session-card:active {
    transform: translateY(-2px) scale(0.99);
    transition-duration: 80ms;
  }

  .session-card-crew {
    background: rgba(192, 57, 43, 0.05);
    border-color: rgba(192, 57, 43, 0.18);
  }

  .session-card-crew:hover {
    background: rgba(192, 57, 43, 0.09);
    border-color: rgba(192, 57, 43, 0.5);
  }

  .session-tag {
    display: inline-flex;
    align-items: center;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    background: var(--color-surface-2);
    color: var(--color-text-muted);
    align-self: flex-start;
    border: 1px solid var(--color-border);
    transition:
      background-color 200ms ease,
      color 200ms ease,
      border-color 200ms ease;
  }

  .session-card:hover .session-tag {
    border-color: rgba(192, 57, 43, 0.25);
  }

  .session-tag-group {
    background: rgba(34, 197, 94, 0.07);
    color: var(--color-success);
    border-color: rgba(34, 197, 94, 0.2);
  }

  .session-tag-crew {
    background: rgba(192, 57, 43, 0.1);
    color: var(--color-accent);
    border-color: rgba(192, 57, 43, 0.25);
  }

  .session-card h3 {
    font-size: var(--text-lg);
    font-weight: 800;
    color: var(--color-text);
    letter-spacing: -0.02em;
    line-height: 1.2;
    transition: color 200ms ease;
  }

  .session-card:hover h3 {
    color: #fff;
  }

  .session-card p {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    line-height: 1.7;
    flex: 1;
    transition: color 200ms ease;
  }

  .session-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text-dim);
    align-self: flex-start;
    margin-top: auto;
    transition: color 200ms ease;
  }

  .session-link-crew {
    color: var(--color-accent);
    opacity: 0.8;
  }

  .session-card:hover .session-link-crew {
    opacity: 1;
  }

  .link-arrow {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    transition: transform 200ms cubic-bezier(0.4, 0, 0.2, 1);
  }

  /* ---- How it works ---- */
  .how-section {
    padding: 100px 0;
    border-bottom: 1px solid var(--color-border);
  }

  .section-title {
    font-size: clamp(1.6rem, 3vw, 2.2rem);
    font-weight: 900;
    letter-spacing: -0.03em;
    margin-bottom: 56px;
  }

  .how-steps {
    display: flex;
    align-items: flex-start;
  }

  .how-step {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
    text-align: center;
    min-width: 0;
  }

  .how-connector {
    flex: 0 0 48px;
    height: 1px;
    background: var(--color-border);
    margin-top: 1.5rem;
    flex-shrink: 0;
  }

  .step-num {
    font-size: 2.5rem;
    font-weight: 900;
    letter-spacing: -0.05em;
    color: var(--color-accent);
    line-height: 1;
    margin-bottom: 8px;
    font-variant-numeric: tabular-nums;
  }

  .how-step h3 {
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--color-text);
    letter-spacing: -0.01em;
  }

  .how-step p {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    line-height: 1.65;
  }

  /* ---- Photo mosaic ---- */
  .photos-section {
    padding: 80px 0 100px;
    border-bottom: 1px solid var(--color-border);
  }

  .photos-header {
    margin-bottom: 40px;
  }

  .photos-header h2 {
    font-size: clamp(1.8rem, 4vw, 2.6rem);
    font-weight: 900;
    letter-spacing: -0.03em;
    margin-top: 4px;
    line-height: 1.1;
  }

  .photos-grid {
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    gap: 16px;
    min-height: 480px;
  }

  .photo-main {
    border-radius: var(--radius-lg);
    overflow: hidden;
    background: var(--color-surface-2);
  }

  .photo-main img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    display: block;
    transition: transform 700ms cubic-bezier(0.4, 0, 0.2, 1);
    outline: 1px solid rgba(255,255,255,0.04);
  }

  .photo-main:hover img {
    transform: scale(1.04);
  }

  .photo-stack {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .photo-card {
    flex: 1;
    border-radius: var(--radius-lg);
    overflow: hidden;
    background: var(--color-surface-2);
    min-height: 0;
  }

  .photo-card img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 700ms cubic-bezier(0.4, 0, 0.2, 1);
    outline: 1px solid rgba(255,255,255,0.04);
  }

  .photo-card:hover img {
    transform: scale(1.05);
  }

  /* ---- Future section ---- */
  .future-section {
    padding: 100px 0;
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
  }

  .future-inner {
    max-width: 620px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 24px;
  }

  .future-inner h2 {
    font-size: clamp(2rem, 5vw, 3.2rem);
    font-weight: 900;
    letter-spacing: -0.04em;
    color: var(--color-text);
    line-height: 1.05;
  }

  .future-inner p {
    font-size: var(--text-base);
    color: var(--color-text-muted);
    line-height: 1.75;
    max-width: 500px;
  }

  .future-link {
    font-size: var(--text-sm);
    padding: 12px 28px;
    margin-top: 4px;
    transition:
      background-color var(--dur-fast) ease,
      border-color var(--dur-fast) ease,
      color var(--dur-fast) ease,
      transform var(--dur-base) var(--ease-standard);
  }

  .future-link:hover {
    transform: translateY(-1px);
  }

  .future-link:active {
    transform: scale(0.96);
    transition-duration: 80ms;
  }

  /* ---- Products section ---- */
  .products-section {
    padding: 100px 0;
    border-bottom: 1px solid var(--color-border);
  }

  .products-inner {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 64px;
    align-items: center;
  }

  .products-text {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .products-text h2 {
    font-size: clamp(1.8rem, 4vw, 2.6rem);
    font-weight: 900;
    letter-spacing: -0.03em;
    color: var(--color-text);
    line-height: 1.1;
  }

  .products-text p {
    font-size: var(--text-base);
    color: var(--color-text-muted);
    line-height: 1.7;
  }

  .products-browse {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text-muted);
    align-self: flex-start;
    transition:
      color var(--dur-fast) ease,
      gap var(--dur-fast) ease;
  }

  .products-browse svg {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
    transition: transform var(--dur-fast) ease;
  }

  .products-browse:hover {
    color: var(--color-text);
  }

  .products-browse:hover svg {
    transform: translate(2px, -2px);
  }

  .deck-cards {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .deck-card {
    display: flex;
    align-items: center;
    gap: 16px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: 20px 24px;
    text-decoration: none;
    transition:
      border-color 220ms ease,
      background-color 220ms ease,
      transform 280ms cubic-bezier(0.4, 0, 0.2, 1),
      box-shadow 280ms ease;
  }

  .deck-card:hover {
    border-color: rgba(192, 57, 43, 0.4);
    background: var(--color-surface-2);
    transform: translateX(4px);
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
  }

  .deck-card:active {
    transform: translateX(2px) scale(0.99);
    transition-duration: 80ms;
  }

  .deck-card-ghost {
    background: transparent;
    border-color: rgba(240, 240, 240, 0.06);
  }

  .deck-card-ghost:hover {
    background: var(--color-surface);
    border-color: var(--color-border);
  }

  .deck-info {
    flex: 1;
    min-width: 0;
  }

  .deck-name {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    letter-spacing: -0.01em;
  }

  .deck-sub {
    font-size: var(--text-xs);
    color: var(--color-text-dim);
    margin-top: 3px;
  }

  .deck-price {
    font-size: var(--text-base);
    font-weight: 800;
    color: var(--color-accent);
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    flex-shrink: 0;
  }

  .deck-arrow {
    font-size: var(--text-base);
    color: var(--color-text-dim);
    flex-shrink: 0;
    transition:
      transform 220ms cubic-bezier(0.4, 0, 0.2, 1),
      color 200ms ease;
  }

  .deck-card:hover .deck-arrow {
    transform: translateX(4px);
    color: var(--color-text-muted);
  }

  /* ---- Final CTA ---- */
  .cta-section {
    padding: 140px 24px;
    background:
      radial-gradient(ellipse 60% 80% at 50% 50%, rgba(192, 57, 43, 0.08) 0%, transparent 70%),
      var(--color-bg);
  }

  .cta-inner {
    max-width: 600px;
    margin: 0 auto;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
  }

  .cta-inner h2 {
    font-size: clamp(2rem, 5vw, 3.5rem);
    font-weight: 900;
    letter-spacing: -0.04em;
    color: var(--color-text);
    line-height: 1.05;
  }

  .cta-inner p {
    font-size: var(--text-lg);
    color: var(--color-text-muted);
    margin-top: -6px;
  }

  .btn-cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background-color: var(--color-accent);
    color: #fff;
    font-size: var(--text-base);
    padding: 18px 52px;
    border-radius: var(--radius);
    font-weight: 700;
    text-decoration: none;
    user-select: none;
    box-shadow: 0 4px 20px rgba(192, 57, 43, 0.35);
    transition:
      background-color var(--dur-fast) ease,
      transform var(--dur-base) var(--ease-standard),
      box-shadow var(--dur-base) ease;
  }

  .btn-cta:hover {
    background-color: var(--color-accent-hover);
    transform: translateY(-2px);
    box-shadow: 0 10px 32px rgba(192, 57, 43, 0.45);
  }

  .btn-cta:active {
    transform: scale(0.96);
    box-shadow: none;
    transition-duration: 80ms;
  }

  .cta-cities {
    font-size: var(--text-sm);
    color: var(--color-text-dim);
    margin-top: -4px;
    letter-spacing: 0.02em;
  }

  /* ---- Responsive ---- */
  @media (max-width: 900px) {
    .products-inner {
      grid-template-columns: 1fr;
      gap: 40px;
    }
  }

  @media (max-width: 768px) {
    .sessions-grid {
      grid-template-columns: 1fr;
    }

    .photos-grid {
      grid-template-columns: 1fr;
      min-height: auto;
    }

    .photo-main {
      height: 300px;
    }

    .photo-stack {
      flex-direction: row;
      height: 200px;
    }

    .how-steps {
      flex-direction: column;
      gap: 40px;
    }

    .how-connector {
      display: none;
    }

    .how-step {
      text-align: left;
    }
  }

  @media (max-width: 480px) {
    .hero-inner {
      padding: 120px 16px 80px;
    }

    .statement-section {
      padding: 80px 16px;
    }

    .photo-stack {
      flex-direction: column;
      height: auto;
    }

    .photo-card {
      height: 180px;
      flex: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-badge, .hero h1, .hero-sub, .hero-actions, .trust-strip {
      animation: none;
    }
    .ticker-track {
      animation: none;
    }
    .hero-photo {
      transition: none;
    }
  }
</style>
