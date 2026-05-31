<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-brand">
      <a href="/" class="footer-logo">
        <img src="/logo_light.svg" alt="Sleeper Scooters Coaching" class="footer-logo-img" />
      </a>
      <p class="footer-tagline">The coaching platform for Aotearoa scootering.</p>
      <a href="https://sleeperscooters.co.nz" target="_blank" rel="noopener" class="footer-main-link">
        sleeperscooters.co.nz
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 3H3a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-3"/>
          <path d="M10 2h4v4"/>
          <path d="M14 2 8 8"/>
        </svg>
      </a>
    </div>

    <div class="footer-col">
      <h4 class="footer-col-title">Platform</h4>
      <ul>
        <li><a href="/coaches">Find a coach</a></li>
        <li><a href="/about">About</a></li>
        <li><a href="/login">Coach login</a></li>
      </ul>
    </div>

    <div class="footer-col">
      <h4 class="footer-col-title">Sleeper Scooters</h4>
      <ul>
        <li>
          <a href="https://sleeperscooters.co.nz" target="_blank" rel="noopener">
            Visit the store
          </a>
        </li>
        <li>
          <a href="https://sleeperscooters.co.nz/products/sleeper-v2-4-5-wide-pre-order-special" target="_blank" rel="noopener">
            Holey Moley V2 · $249
          </a>
        </li>
        <li>
          <a href="https://sleeperscooters.co.nz/products/bullet-5-wide-deck-pre-order-special" target="_blank" rel="noopener">
            Bullet 5 Wide · $349
          </a>
        </li>
        <li>
          <a href="https://sleeperscooters.co.nz/collections/decks" target="_blank" rel="noopener">
            Shop decks
          </a>
        </li>
        <li>
          <a href="https://sleeperscooters.co.nz/collections/all" target="_blank" rel="noopener">
            Parts and more
          </a>
        </li>
      </ul>
    </div>
  </div>

  <div class="footer-bottom">
    <span class="footer-copy">© 2026 Sleeper Scooters. Aotearoa NZ.</span>
    <span class="footer-dot" aria-hidden="true">·</span>
    <a href="https://sleeperscooters.co.nz" target="_blank" rel="noopener" class="footer-bottom-link">sleeperscooters.co.nz</a>
  </div>
</footer>

<style>
  .site-footer {
    border-top: 1px solid var(--color-border);
    background: var(--color-surface);
    padding: 64px 24px 0;
  }

  .footer-inner {
    max-width: 1100px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: 2fr 1fr 1fr;
    gap: 48px;
    padding-bottom: 48px;
  }

  .footer-brand {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .footer-logo {
    display: inline-flex;
    transition: opacity var(--dur-fast) ease;
  }

  .footer-logo:hover { opacity: 0.7; }

  .footer-logo-img {
    height: 22px;
    width: auto;
  }

  .footer-tagline {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    line-height: 1.6;
    max-width: 260px;
  }

  .footer-main-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: var(--text-sm);
    color: var(--color-accent);
    font-weight: 600;
    transition: opacity var(--dur-fast) ease;
    align-self: flex-start;
  }

  .footer-main-link:hover { opacity: 0.8; }

  .footer-main-link svg {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
  }

  .footer-col-title {
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-text-dim);
    margin-bottom: 20px;
  }

  .footer-col ul {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .footer-col a {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    transition: color var(--dur-fast) ease;
    line-height: 1;
  }

  .footer-col a:hover { color: var(--color-text); }

  .footer-bottom {
    max-width: 1100px;
    margin: 0 auto;
    padding: 20px 0 24px;
    border-top: 1px solid var(--color-border);
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .footer-copy {
    font-size: var(--text-xs);
    color: var(--color-text-dim);
  }

  .footer-dot {
    color: var(--color-border);
    font-size: var(--text-xs);
  }

  .footer-bottom-link {
    font-size: var(--text-xs);
    color: var(--color-text-dim);
    transition: color var(--dur-fast) ease;
  }

  .footer-bottom-link:hover { color: var(--color-text-muted); }

  @media (max-width: 768px) {
    .footer-inner {
      grid-template-columns: 1fr 1fr;
      gap: 40px;
    }

    .footer-brand {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 480px) {
    .site-footer {
      padding: 48px 16px 0;
    }

    .footer-inner {
      grid-template-columns: 1fr;
      gap: 32px;
    }

    .footer-brand {
      grid-column: auto;
    }
  }
</style>
