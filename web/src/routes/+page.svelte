<script lang="ts">
  import PublicNav from '$lib/components/PublicNav.svelte'
  import { reveal } from '$lib/actions/reveal.js'
</script>

<svelte:head>
  <title>Sleeper Coaching — Train with the Sleeper team</title>
  <meta name="description" content="Aotearoa's first pro scooter coaching platform. Train with sponsored Sleeper athletes at real parks across NZ. Private sessions, group sessions, book with your crew." />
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
      <div class="hero-badge">AOTEAROA · SLEEPER COACHING</div>
      <h1>Train with the people<br />who built NZ scootering.</h1>
      <p class="hero-sub">
        Coached by actual Sleeper athletes. Private sessions, group sessions, or lock it in for your crew — all over Aotearoa.
      </p>
      <div class="hero-actions">
        <a href="/coaches" class="btn btn-primary hero-cta">Find a coach near you</a>
        <a href="/about" class="btn btn-ghost hero-secondary">Learn more</a>
      </div>
      <div class="trust-strip">
        <span>FRS Nationals</span>
        <span class="dot" aria-hidden="true">·</span>
        <span>WorldSkate Oceania</span>
        <span class="dot" aria-hidden="true">·</span>
        <span>NZ champion riders</span>
        <span class="dot" aria-hidden="true">·</span>
        <span>Real parks</span>
      </div>
    </div>
  </section>

  <!-- Ticker -->
  <div class="ticker-wrap" aria-hidden="true">
    <div class="ticker-track">
      <span class="ticker-item">SLEEPER ATHLETES</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">FRS NATIONALS</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">WORLDSKATE OCEANIA</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">AOTEAROA NZ</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">THE REAL SCENE</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">RIDE THE DREAM</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">SLEEPER ATHLETES</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">FRS NATIONALS</span>
      <span class="ticker-sep">·</span>
      <span class="ticker-item">WORLDSKATE OCEANIA</span>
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
        Not a lesson.<br />A session with someone who actually rides.
      </p>
      <p class="statement-body">
        Every coach on this platform is a sponsored Sleeper athlete. They've competed at FRS Nationals, trained at the top level in NZ, and they know what it actually takes to progress. This is not PE class.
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
        <div class="session-card card-lift" use:reveal={{ delay: 0 }}>
          <div class="session-tag">Private</div>
          <h3>Just you and your coach.</h3>
          <p>One on one at your local park. Your tricks, your goals, your pace. The fastest way to actually get better.</p>
          <a href="/coaches" class="session-link">
            Book a private session
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4"/>
            </svg>
          </a>
        </div>
        <div class="session-card card-lift" use:reveal={{ delay: 100 }}>
          <div class="session-tag session-tag-group">Group</div>
          <h3>A few spots, a proper session.</h3>
          <p>Small groups up to 8 riders. Learn alongside others, get coached on the same runs, see what actually works.</p>
          <a href="/coaches" class="session-link">
            Find group sessions
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4"/>
            </svg>
          </a>
        </div>
        <div class="session-card card-lift session-card-accent" use:reveal={{ delay: 200 }}>
          <div class="session-tag session-tag-crew">Friend group</div>
          <h3>Your crew, your session.</h3>
          <p>Lock in a spot, share a link with your mates, everyone pays separately. You all show up together.</p>
          <a href="/coaches" class="session-link">
            Book for your crew
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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
          <img src="/photo-session.webp" alt="Riders at a NZ skatepark session" loading="lazy" />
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
    <div class="future-inner" use:reveal>
      <div class="overline">JUST THE START</div>
      <h2>Coaching first.<br />Everything else next.</h2>
      <p>
        Sleeper Coaching is part of something bigger for NZ scootering. Events, competitions, training camps — we're building the infrastructure for this scene to grow properly. If you're booking now, you're in early. That matters.
      </p>
      <a href="/about" class="btn btn-outline future-link">Learn what's coming</a>
    </div>
  </section>

  <!-- Deck cross-link -->
  <section class="decks-section">
    <div class="container">
      <div class="decks-inner" use:reveal>
        <div class="decks-text">
          <div class="overline">SLEEPER SCOOTERS</div>
          <h2>Ride Sleeper.<br />Train Sleeper.</h2>
          <p>
            The same brand that makes the decks now runs the coaching. Two decks — the Holey Moley V2 and the Bullet 5 Wide — designed and tested by the team coaching here.
          </p>
          <a href="https://sleeperscooters.co.nz/collections/decks" target="_blank" rel="noopener" class="decks-browse">
            Browse all decks
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4"/>
            </svg>
          </a>
        </div>
        <div class="decks-cards">
          <a href="https://sleeperscooters.co.nz/products/sleeper-v2-4-5-wide-pre-order-special" target="_blank" rel="noopener" class="deck-card card-lift">
            <div class="deck-name">Holey Moley V2</div>
            <div class="deck-sub">4.5" · Park and hybrid</div>
            <div class="deck-price">$249</div>
            <span class="deck-arrow" aria-hidden="true">→</span>
          </a>
          <a href="https://sleeperscooters.co.nz/products/bullet-5-wide-deck-pre-order-special" target="_blank" rel="noopener" class="deck-card card-lift">
            <div class="deck-name">Bullet 5 Wide</div>
            <div class="deck-sub">5" · Park speed and swing</div>
            <div class="deck-price">$349</div>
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
      <p>Sessions available across Aotearoa — find a coach near you today.</p>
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
    transform: scale(1.03);
    transition: transform 8s ease;
  }

  .hero:hover .hero-photo {
    transform: scale(1.0);
  }

  .hero-overlay {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(to bottom, rgba(10,10,10,0.35) 0%, rgba(10,10,10,0.55) 50%, rgba(10,10,10,0.92) 100%),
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
    border: 1px solid rgba(240, 240, 240, 0.25);
    border-radius: 999px;
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: rgba(240, 240, 240, 0.9);
    margin-bottom: 36px;
    background: rgba(240, 240, 240, 0.08);
    animation: hero-rise 600ms cubic-bezier(0.19, 1, 0.22, 1) 80ms both;
  }

  .hero h1 {
    font-size: clamp(2.8rem, 8vw, 5.5rem);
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
    color: rgba(240, 240, 240, 0.85);
    max-width: 540px;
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
    font-size: var(--text-base);
    padding: 16px 40px;
    border-radius: var(--radius);
    box-shadow: 0 4px 20px rgba(192, 57, 43, 0.4);
  }

  .hero-secondary {
    font-size: var(--text-base);
    padding: 16px 28px;
    border-radius: var(--radius);
    border-color: rgba(240, 240, 240, 0.25);
    color: rgba(240, 240, 240, 0.85);
  }

  .hero-secondary:hover {
    border-color: rgba(240, 240, 240, 0.5);
    color: #fff;
    background: rgba(240, 240, 240, 0.08);
  }

  .trust-strip {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 36px;
    font-size: var(--text-sm);
    color: rgba(240, 240, 240, 0.55);
    animation: hero-rise 500ms cubic-bezier(0.19, 1, 0.22, 1) 580ms both;
  }

  .dot { color: rgba(240, 240, 240, 0.25); }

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
    display: flex;
    align-items: center;
    gap: 20px;
    width: max-content;
    animation: ticker-scroll 28s linear infinite;
    white-space: nowrap;
  }

  .ticker-item {
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-text-dim);
  }

  .ticker-sep {
    color: var(--color-accent);
    font-size: var(--text-xs);
    opacity: 0.6;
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
    font-size: clamp(1.8rem, 4vw, 2.8rem);
    font-weight: 900;
    line-height: 1.15;
    letter-spacing: -0.03em;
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
  }

  .session-card-accent {
    background: rgba(192, 57, 43, 0.06);
    border-color: rgba(192, 57, 43, 0.2);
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
  }

  .session-tag-group {
    background: rgba(34, 197, 94, 0.08);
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
  }

  .session-card p {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    line-height: 1.7;
    flex: 1;
  }

  .session-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-accent);
    transition:
      gap var(--dur-fast) ease,
      opacity var(--dur-fast) ease;
    align-self: flex-start;
    margin-top: auto;
  }

  .session-link svg {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    transition: transform var(--dur-fast) ease;
  }

  .session-link:hover svg {
    transform: translateX(3px);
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
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    height: 520px;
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
    transition: transform 600ms var(--ease-standard);
  }

  .photo-main:hover img {
    transform: scale(1.03);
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
    transition: transform 600ms var(--ease-standard);
  }

  .photo-card:hover img {
    transform: scale(1.04);
  }

  /* ---- Future section ---- */
  .future-section {
    padding: 120px 24px;
    border-bottom: 1px solid var(--color-border);
    background:
      radial-gradient(ellipse 60% 80% at 50% 50%, rgba(192, 57, 43, 0.07) 0%, transparent 70%),
      var(--color-bg);
  }

  .future-inner {
    max-width: 680px;
    margin: 0 auto;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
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
    max-width: 520px;
  }

  .future-link {
    font-size: var(--text-sm);
    padding: 12px 28px;
    margin-top: 4px;
  }

  /* ---- Decks section ---- */
  .decks-section {
    padding: 100px 0;
    border-bottom: 1px solid var(--color-border);
  }

  .decks-inner {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 64px;
    align-items: center;
  }

  .decks-text {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .decks-text h2 {
    font-size: clamp(1.8rem, 4vw, 2.6rem);
    font-weight: 900;
    letter-spacing: -0.03em;
    color: var(--color-text);
    line-height: 1.1;
  }

  .decks-text p {
    font-size: var(--text-base);
    color: var(--color-text-muted);
    line-height: 1.7;
  }

  .decks-browse {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-text-muted);
    transition:
      color var(--dur-fast) ease;
    align-self: flex-start;
  }

  .decks-browse svg {
    width: 14px;
    height: 14px;
    transition: transform var(--dur-fast) ease;
  }

  .decks-browse:hover {
    color: var(--color-text);
  }

  .decks-browse:hover svg {
    transform: translateX(3px);
  }

  .decks-cards {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .deck-card {
    position: relative;
    display: flex;
    align-items: center;
    gap: 16px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: 24px 28px;
    text-decoration: none;
  }

  .deck-name {
    font-size: var(--text-base);
    font-weight: 800;
    color: var(--color-text);
    letter-spacing: -0.02em;
    flex: 1;
  }

  .deck-sub {
    font-size: var(--text-xs);
    color: var(--color-text-dim);
    margin-top: 4px;
  }

  .deck-price {
    font-size: var(--text-lg);
    font-weight: 800;
    color: var(--color-accent);
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    flex-shrink: 0;
  }

  .deck-arrow {
    font-size: var(--text-lg);
    color: var(--color-text-dim);
    flex-shrink: 0;
    transition:
      transform var(--dur-fast) ease,
      color var(--dur-fast) ease;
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
    transition:
      background-color var(--dur-fast) ease,
      transform var(--dur-base) var(--ease-standard),
      box-shadow var(--dur-base) ease;
    text-decoration: none;
    user-select: none;
    box-shadow: 0 4px 20px rgba(192, 57, 43, 0.35);
  }

  .btn-cta:hover {
    background-color: var(--color-accent-hover);
    transform: translateY(-2px);
    box-shadow: 0 10px 32px rgba(192, 57, 43, 0.45);
  }

  .btn-cta:active {
    transform: scale(0.96);
    box-shadow: none;
  }

  .cta-cities {
    font-size: var(--text-sm);
    color: var(--color-text-dim);
    margin-top: -4px;
    letter-spacing: 0.02em;
  }

  /* ---- Responsive ---- */
  @media (max-width: 900px) {
    .decks-inner {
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
      height: auto;
    }

    .photo-main {
      height: 320px;
    }

    .photo-stack {
      flex-direction: row;
      height: 220px;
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

    .step-num {
      font-size: 2rem;
    }
  }

  @media (max-width: 480px) {
    .hero-inner {
      padding: 120px 16px 80px;
    }

    .statement-section,
    .future-section {
      padding: 80px 16px;
    }

    .photo-stack {
      flex-direction: column;
      height: auto;
    }

    .photo-card {
      height: 200px;
      flex: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-badge,
    .hero h1,
    .hero-sub,
    .hero-actions,
    .trust-strip {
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
