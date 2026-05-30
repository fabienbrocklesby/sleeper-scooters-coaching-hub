<script lang="ts">
  import PublicNav from '$lib/components/PublicNav.svelte'
  import { reveal } from '$lib/actions/reveal.js'
</script>

<svelte:head>
  <title>Sleeper Coaching — Train with the Sleeper team</title>
  <meta name="description" content="Book a session with sponsored Sleeper riders. Private sessions, group sessions, or book with your crew — all over NZ." />
</svelte:head>

<PublicNav />

<div class="page">

  <!-- Hero -->
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-badge">SLEEPER SCOOTERS COACHING</div>
      <h1>The crew is here.<br />Are you in?</h1>
      <p class="hero-sub">
        Train with sponsored Sleeper riders. Private sessions, group sessions, or book with your crew — all over NZ.
      </p>
      <a href="/coaches" class="btn btn-primary hero-cta">Find a coach</a>
      <div class="trust-strip">
        <span>Private sessions</span>
        <span class="dot">·</span>
        <span>Group sessions</span>
        <span class="dot">·</span>
        <span>Book with your crew</span>
      </div>
    </div>
  </section>

  <!-- What is this -->
  <section class="what-section">
    <div class="what-inner" use:reveal>
      <div class="overline">SLEEPER COACHING</div>
      <p class="what-headline">
        This isn't your average lesson. You're training with riders who are actually on the Sleeper team.
      </p>
      <p class="what-sub">
        Every coach is a sponsored Sleeper athlete. Real credentials, proper sessions, real parks near you.
      </p>
    </div>
  </section>

  <!-- Why different -->
  <section class="why-section">
    <div class="container">
      <h2 class="section-title" use:reveal>Why it's different</h2>
      <div class="why-grid">
        <div class="why-card" use:reveal={{ delay: 0 }}>
          <div class="why-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <h3>Real riders</h3>
          <p>Not PE teachers. The Sleeper team: the people actually shaping NZ scootering.</p>
        </div>
        <div class="why-card" use:reveal={{ delay: 120 }}>
          <div class="why-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
          </div>
          <h3>Your local park</h3>
          <p>Sessions at your nearest skatepark. No travel, no strangers' places.</p>
        </div>
        <div class="why-card" use:reveal={{ delay: 240 }}>
          <div class="why-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <line x1="19" y1="8" x2="19" y2="14"/>
              <line x1="22" y1="11" x2="16" y2="11"/>
            </svg>
          </div>
          <h3>Your crew welcome</h3>
          <p>Bring your mates. Friend group bookings available — share a link and get everyone in.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- How it works -->
  <section class="how-section">
    <div class="container">
      <h2 class="section-title" use:reveal>How it works</h2>
      <div class="how-steps">
        <div class="how-step" use:reveal={{ delay: 0 }}>
          <div class="step-num">01</div>
          <h3>Find a coach near you</h3>
          <p>Pick your city or region. See all the Sleeper riders coaching in your area.</p>
        </div>
        <div class="how-step" use:reveal={{ delay: 150 }}>
          <div class="step-num">02</div>
          <h3>Choose your session</h3>
          <p>Private, group, or friend group. Book a time that works for you.</p>
        </div>
        <div class="how-step" use:reveal={{ delay: 300 }}>
          <div class="step-num">03</div>
          <h3>Show up and ride</h3>
          <p>Coach confirms, you get the details. Just show up at the park.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Final CTA -->
  <section class="cta-section">
    <div class="cta-inner" use:reveal>
      <h2>Ready to level up?</h2>
      <p>Sessions available across NZ — find a coach near you today.</p>
      <a href="/coaches" class="btn-cta">Find a coach</a>
      <div class="cta-cities">Auckland · Wellington · Christchurch · Dunedin · More</div>
    </div>
  </section>

</div>

<style>
  .page {
    min-height: 100vh;
  }

  /* ---- Hero ---- */
  .hero {
    min-height: 100vh;
    display: flex;
    align-items: center;
    background:
      radial-gradient(ellipse 70% 60% at 65% 40%, rgba(192, 57, 43, 0.10) 0%, transparent 65%),
      radial-gradient(ellipse 40% 40% at 25% 75%, rgba(192, 57, 43, 0.05) 0%, transparent 60%),
      var(--color-bg);
    border-bottom: 1px solid var(--color-border);
  }

  .hero-inner {
    max-width: 720px;
    margin: 0 auto;
    padding: 120px 24px 80px;
    text-align: center;
  }

  /* Hero entrance — staggered fade-up on load */
  @keyframes hero-rise {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .hero-badge {
    display: inline-flex;
    align-items: center;
    padding: 5px 16px;
    border: 1px solid rgba(192, 57, 43, 0.3);
    border-radius: 999px;
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-accent);
    margin-bottom: 36px;
    background: var(--color-accent-dim);
    animation: hero-rise 600ms cubic-bezier(0.19, 1, 0.22, 1) 80ms both;
  }

  .hero h1 {
    font-size: clamp(3rem, 9vw, 5.5rem);
    font-weight: 900;
    line-height: 1.0;
    letter-spacing: -0.04em;
    margin-bottom: 28px;
    color: var(--color-text);
    animation: hero-rise 700ms cubic-bezier(0.19, 1, 0.22, 1) 200ms both;
  }

  .hero-sub {
    font-size: var(--text-lg);
    color: var(--color-text-muted);
    max-width: 500px;
    margin: 0 auto 40px;
    line-height: 1.7;
    animation: hero-rise 600ms cubic-bezier(0.19, 1, 0.22, 1) 360ms both;
  }

  .hero-cta {
    font-size: var(--text-base);
    padding: 16px 44px;
    border-radius: var(--radius);
    animation: hero-rise 550ms cubic-bezier(0.19, 1, 0.22, 1) 480ms both;
  }

  .trust-strip {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 32px;
    font-size: var(--text-sm);
    color: var(--color-text-dim);
    animation: hero-rise 500ms cubic-bezier(0.19, 1, 0.22, 1) 580ms both;
  }

  .dot { color: var(--color-border); }

  /* ---- What section ---- */
  .what-section {
    padding: 100px 24px;
    border-bottom: 1px solid var(--color-border);
  }

  .what-inner {
    max-width: 680px;
    margin: 0 auto;
    text-align: center;
  }

  .overline {
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-accent);
    margin-bottom: 24px;
  }

  .what-headline {
    font-size: clamp(1.4rem, 3vw, 2rem);
    font-weight: 800;
    line-height: 1.3;
    letter-spacing: -0.03em;
    color: var(--color-text);
    margin-bottom: 20px;
  }

  .what-sub {
    font-size: var(--text-base);
    color: var(--color-text-muted);
    line-height: 1.7;
  }

  /* ---- Why section ---- */
  .why-section {
    padding: 100px 0;
    border-bottom: 1px solid var(--color-border);
  }

  .container {
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 24px;
  }

  .section-title {
    font-size: var(--text-2xl);
    font-weight: 800;
    letter-spacing: -0.03em;
    margin-bottom: 48px;
    text-align: center;
  }

  .why-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }

  .why-card {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: 32px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    transition:
      border-color var(--dur-base) ease,
      background-color var(--dur-base) ease,
      transform var(--dur-moderate) var(--ease-standard),
      box-shadow var(--dur-moderate) var(--ease-standard);
  }

  .why-card:hover {
    border-color: rgba(192, 57, 43, 0.4);
    background-color: var(--color-surface-2);
    transform: translateY(-4px);
    box-shadow: var(--shadow-card-hover);
  }

  .why-icon {
    width: 40px;
    height: 40px;
    color: var(--color-accent);
    transition: transform var(--dur-moderate) var(--ease-standard);
  }

  .why-icon svg {
    width: 100%;
    height: 100%;
  }

  .why-card:hover .why-icon {
    transform: scale(1.1);
  }

  .why-card h3 {
    font-size: var(--text-lg);
    font-weight: 700;
    color: var(--color-text);
    letter-spacing: -0.02em;
  }

  .why-card p {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    line-height: 1.65;
  }

  /* ---- How section ---- */
  .how-section {
    padding: 100px 0;
    border-bottom: 1px solid var(--color-border);
  }

  .how-steps {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0;
    position: relative;
  }

  .how-steps::before {
    content: '';
    position: absolute;
    top: 28px;
    left: calc(100% / 6);
    right: calc(100% / 6);
    height: 1px;
    background: var(--color-border);
  }

  .how-step {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 0 32px;
    text-align: center;
  }

  .how-step:first-child { padding-left: 0; }
  .how-step:last-child { padding-right: 0; }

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

  /* ---- CTA section ---- */
  .cta-section {
    padding: 120px 24px;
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
  }

  .cta-inner p {
    font-size: var(--text-lg);
    color: var(--color-text-muted);
    margin-top: -8px;
  }

  .btn-cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background-color: var(--color-accent);
    color: #fff;
    font-size: var(--text-base);
    padding: 16px 48px;
    border-radius: var(--radius);
    font-weight: 700;
    transition:
      background-color var(--dur-fast) ease,
      transform var(--dur-base) var(--ease-standard),
      box-shadow var(--dur-base) ease;
    text-decoration: none;
    user-select: none;
  }

  .btn-cta:hover {
    background-color: var(--color-accent-hover);
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(192, 57, 43, 0.35);
  }

  .btn-cta:active {
    transform: scale(0.96);
    box-shadow: none;
  }

  .cta-cities {
    font-size: var(--text-sm);
    color: var(--color-text-dim);
    margin-top: -4px;
  }

  /* ---- Responsive ---- */
  @media (max-width: 768px) {
    .why-grid {
      grid-template-columns: 1fr;
    }

    .how-steps {
      grid-template-columns: 1fr;
      gap: 40px;
    }

    .how-steps::before {
      display: none;
    }

    .how-step {
      padding: 0;
      text-align: left;
    }

    .step-num {
      font-size: 2rem;
    }
  }

  @media (max-width: 480px) {
    .hero-inner {
      padding: 100px 16px 60px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-badge,
    .hero h1,
    .hero-sub,
    .hero-cta,
    .trust-strip {
      animation: none;
    }
  }
</style>
