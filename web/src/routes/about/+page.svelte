<script lang="ts">
  import PublicNav from '$lib/components/PublicNav.svelte'
  import { reveal } from '$lib/actions/reveal.js'
</script>

<svelte:head>
  <title>About — Sleeper Coaching</title>
  <meta name="description" content="Sleeper Coaching is Aotearoa's first pro scooter coaching platform, built by the same team behind NZ's only pro scooter brand. The coaching platform is just the start." />
</svelte:head>

<PublicNav />

<div class="page">

  <!-- Hero -->
  <section class="about-hero">
    <div class="about-hero-inner">
      <div class="hero-badge">ABOUT SLEEPER COACHING</div>
      <h1>Sleeper Coaching<br />is the first chapter.</h1>
      <p class="hero-sub">
        NZ's first pro scooter coaching platform. Built by the same crew that built NZ's only pro scooter brand.
      </p>
    </div>
  </section>

  <!-- Photo banner -->
  <div class="photo-banner" aria-hidden="true">
    <img src="/photo-hero.jpeg" alt="" class="banner-photo" loading="lazy" />
    <div class="banner-overlay"></div>
  </div>

  <!-- Story -->
  <section class="content-section">
    <div class="container">
      <div class="content-grid">
        <div class="content-label" use:reveal>
          <div class="overline">THE STORY</div>
        </div>
        <div class="content-body" use:reveal={{ delay: 80 }}>
          <h2>Born at the same parks you ride.</h2>
          <p>
            Sleeper Scooters started in Nelson, Aotearoa, built by people who actually ride. Not a brand dreamed up in a boardroom — built at the skatepark, tested for real, backed by riders who care about NZ scootering.
          </p>
          <p>
            The coaching platform is a direct extension of that. The Sleeper team coaching the next generation of NZ riders, at real parks, with real credentials. The same brand, the same people, now running sessions.
          </p>
        </div>
      </div>
    </div>
  </section>

  <div class="section-divider"></div>

  <!-- Coaches -->
  <section class="content-section">
    <div class="container">
      <div class="content-grid">
        <div class="content-label" use:reveal>
          <div class="overline">THE COACHES</div>
        </div>
        <div class="content-body" use:reveal={{ delay: 80 }}>
          <h2>Sponsored athletes who coach.</h2>
          <p>
            Every coach on Sleeper Coaching is a sponsored Sleeper athlete. They've competed at FRS Nationals and WorldSkate events. They ride the decks, they know the parks, and they can actually show you what it takes.
          </p>
          <p>
            This isn't someone who used to ride years ago, or a PE teacher with a weekend qualification. These are people who are genuinely at the top of NZ scootering right now.
          </p>
          <a href="/coaches" class="content-link">
            See the coaches
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4"/>
            </svg>
          </a>
        </div>
      </div>
    </div>
  </section>

  <div class="section-divider"></div>

  <!-- Vision -->
  <section class="content-section">
    <div class="container">
      <div class="content-grid">
        <div class="content-label" use:reveal>
          <div class="overline">WHAT'S COMING</div>
        </div>
        <div class="content-body" use:reveal={{ delay: 80 }}>
          <h2>Coaching first. Everything else next.</h2>
          <p>
            Sleeper Coaching is part of something much bigger for NZ scootering. The coaching platform is just the foundation.
          </p>
          <div class="coming-list">
            <div class="coming-item" use:reveal={{ delay: 0 }}>
              <div class="coming-dot"></div>
              <div>
                <strong>Events and competitions</strong>
                <p>Properly run NZ scooter events, ticketed through this platform.</p>
              </div>
            </div>
            <div class="coming-item" use:reveal={{ delay: 80 }}>
              <div class="coming-dot"></div>
              <div>
                <strong>Training camps</strong>
                <p>Multi-day camps with the Sleeper team, at parks across Aotearoa.</p>
              </div>
            </div>
            <div class="coming-item" use:reveal={{ delay: 160 }}>
              <div class="coming-dot"></div>
              <div>
                <strong>More coaches, more cities</strong>
                <p>More Sleeper athletes joining the platform, more regions covered.</p>
              </div>
            </div>
            <div class="coming-item" use:reveal={{ delay: 240 }}>
              <div class="coming-dot"></div>
              <div>
                <strong>The NZ scooter scene, built properly</strong>
                <p>Infrastructure for the sport to grow at every level — from your first session to nationals.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="section-divider"></div>

  <!-- The brand -->
  <section class="content-section">
    <div class="container">
      <div class="content-grid">
        <div class="content-label" use:reveal>
          <div class="overline">SLEEPER SCOOTERS</div>
        </div>
        <div class="content-body" use:reveal={{ delay: 80 }}>
          <h2>Aotearoa's only pro scooter brand.</h2>
          <p>
            Sleeper Scooters was born in Nelson and built to be ridden seriously. Backed by the NZ scooter scene, sponsors of FRS Nationals and the WorldSkate Oceania Championship. Team riders have competed at WorldSkate World Championships and won at home.
          </p>
          <p>
            Two decks, both designed and refined by people who ride them. The Holey Moley V2 for park and hybrid. The Bullet 5 Wide for speed and swing. Made to be ridden hard and feel right.
          </p>
          <div class="deck-links">
            <a href="https://sleeperscooters.co.nz/products/sleeper-v2-4-5-wide-pre-order-special" target="_blank" rel="noopener" class="deck-link">
              <span class="deck-link-name">Holey Moley V2</span>
              <span class="deck-link-price">$249</span>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4"/>
              </svg>
            </a>
            <a href="https://sleeperscooters.co.nz/products/bullet-5-wide-deck-pre-order-special" target="_blank" rel="noopener" class="deck-link">
              <span class="deck-link-name">Bullet 5 Wide</span>
              <span class="deck-link-price">$349</span>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4"/>
              </svg>
            </a>
            <a href="https://sleeperscooters.co.nz" target="_blank" rel="noopener" class="content-link" style="margin-top: 4px;">
              Visit sleeperscooters.co.nz
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 3H3a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-3"/>
                <path d="M10 2h4v4"/>
                <path d="M14 2 8 8"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section class="about-cta">
    <div class="about-cta-inner" use:reveal>
      <h2>Get into it.</h2>
      <p>Find a coach near you and book your first session.</p>
      <a href="/coaches" class="btn-cta">Find a coach near you</a>
    </div>
  </section>

</div>

<style>
  .page {
    min-height: 100vh;
  }

  /* ---- About hero ---- */
  .about-hero {
    padding: 160px 24px 100px;
    border-bottom: 1px solid var(--color-border);
    background:
      radial-gradient(ellipse 60% 50% at 30% 60%, rgba(192, 57, 43, 0.08) 0%, transparent 60%),
      var(--color-bg);
  }

  .about-hero-inner {
    max-width: 760px;
    margin: 0 auto;
  }

  @keyframes hero-rise {
    from { opacity: 0; transform: translateY(16px); }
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
    margin-bottom: 32px;
    background: var(--color-accent-dim);
    animation: hero-rise 600ms cubic-bezier(0.19, 1, 0.22, 1) 80ms both;
  }

  .about-hero h1 {
    font-size: clamp(2.5rem, 7vw, 4.5rem);
    font-weight: 900;
    line-height: 1.0;
    letter-spacing: -0.04em;
    color: var(--color-text);
    margin-bottom: 28px;
    animation: hero-rise 700ms cubic-bezier(0.19, 1, 0.22, 1) 200ms both;
  }

  .hero-sub {
    font-size: var(--text-lg);
    color: var(--color-text-muted);
    max-width: 500px;
    line-height: 1.7;
    animation: hero-rise 600ms cubic-bezier(0.19, 1, 0.22, 1) 360ms both;
  }

  /* ---- Photo banner ---- */
  .photo-banner {
    position: relative;
    height: 400px;
    overflow: hidden;
    background: var(--color-surface-2);
  }

  .banner-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 40%;
  }

  .banner-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to bottom,
      rgba(10,10,10,0.4) 0%,
      rgba(10,10,10,0.1) 50%,
      rgba(10,10,10,0.5) 100%
    );
  }

  /* ---- Content sections ---- */
  .container {
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 24px;
  }

  .content-section {
    padding: 80px 0;
  }

  .content-grid {
    display: grid;
    grid-template-columns: 200px 1fr;
    gap: 48px;
    align-items: start;
  }

  .content-label {
    padding-top: 6px;
  }

  .overline {
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-accent);
  }

  .content-body h2 {
    font-size: clamp(1.6rem, 3.5vw, 2.4rem);
    font-weight: 900;
    letter-spacing: -0.03em;
    color: var(--color-text);
    margin-bottom: 24px;
    line-height: 1.1;
  }

  .content-body p {
    font-size: var(--text-base);
    color: var(--color-text-muted);
    line-height: 1.75;
    margin-bottom: 16px;
  }

  .content-body p:last-child {
    margin-bottom: 0;
  }

  .content-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: var(--text-sm);
    font-weight: 600;
    color: var(--color-accent);
    transition:
      gap var(--dur-fast) ease,
      opacity var(--dur-fast) ease;
    margin-top: 20px;
  }

  .content-link svg {
    width: 14px;
    height: 14px;
    transition: transform var(--dur-fast) ease;
  }

  .content-link:hover svg {
    transform: translateX(3px);
  }

  .section-divider {
    height: 1px;
    background: var(--color-border);
    max-width: 1100px;
    margin: 0 auto;
  }

  /* ---- Coming list ---- */
  .coming-list {
    display: flex;
    flex-direction: column;
    gap: 24px;
    margin-top: 28px;
  }

  .coming-item {
    display: flex;
    gap: 16px;
    align-items: flex-start;
  }

  .coming-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--color-accent);
    flex-shrink: 0;
    margin-top: 8px;
  }

  .coming-item strong {
    display: block;
    font-size: var(--text-base);
    font-weight: 700;
    color: var(--color-text);
    margin-bottom: 4px;
    letter-spacing: -0.01em;
  }

  .coming-item p {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    line-height: 1.6;
    margin: 0;
  }

  /* ---- Deck links ---- */
  .deck-links {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 28px;
  }

  .deck-link {
    display: flex;
    align-items: center;
    gap: 12px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: 16px 20px;
    transition:
      border-color var(--dur-fast) ease,
      background var(--dur-fast) ease,
      transform var(--dur-base) var(--ease-standard);
    text-decoration: none;
  }

  .deck-link:hover {
    border-color: rgba(192, 57, 43, 0.4);
    background: var(--color-surface-2);
    transform: translateX(3px);
  }

  .deck-link-name {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-text);
    flex: 1;
  }

  .deck-link-price {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-accent);
    font-variant-numeric: tabular-nums;
  }

  .deck-link svg {
    width: 14px;
    height: 14px;
    color: var(--color-text-dim);
    flex-shrink: 0;
    transition:
      transform var(--dur-fast) ease,
      color var(--dur-fast) ease;
  }

  .deck-link:hover svg {
    transform: translateX(3px);
    color: var(--color-text-muted);
  }

  /* ---- About CTA ---- */
  .about-cta {
    padding: 120px 24px;
    border-top: 1px solid var(--color-border);
    background:
      radial-gradient(ellipse 60% 80% at 50% 50%, rgba(192, 57, 43, 0.07) 0%, transparent 70%),
      var(--color-bg);
  }

  .about-cta-inner {
    max-width: 500px;
    margin: 0 auto;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  .about-cta-inner h2 {
    font-size: clamp(2rem, 5vw, 3.2rem);
    font-weight: 900;
    letter-spacing: -0.04em;
    color: var(--color-text);
  }

  .about-cta-inner p {
    font-size: var(--text-lg);
    color: var(--color-text-muted);
  }

  .btn-cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background-color: var(--color-accent);
    color: #fff;
    font-size: var(--text-base);
    padding: 16px 44px;
    border-radius: var(--radius);
    font-weight: 700;
    transition:
      background-color var(--dur-fast) ease,
      transform var(--dur-base) var(--ease-standard),
      box-shadow var(--dur-base) ease;
    text-decoration: none;
    user-select: none;
    margin-top: 8px;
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

  /* ---- Responsive ---- */
  @media (max-width: 768px) {
    .photo-banner {
      height: 260px;
    }

    .content-grid {
      grid-template-columns: 1fr;
      gap: 16px;
    }

    .content-section {
      padding: 60px 0;
    }
  }

  @media (max-width: 480px) {
    .about-hero {
      padding: 120px 16px 80px;
    }

    .about-cta {
      padding: 80px 16px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-badge,
    .about-hero h1,
    .hero-sub {
      animation: none;
    }
  }
</style>
