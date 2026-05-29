<svelte:head>
  <title>Booking Submitted — Sleeper Coaching</title>
</svelte:head>

<div class="confirm-page">
  <div class="confirm-card">
    <div class="check">✓</div>
    <h1>Booking submitted!</h1>
    <p>Your payment is being processed. You'll receive a confirmation email once it's confirmed.</p>
    <p class="sub">This usually takes less than a minute.</p>
    <a href="/" class="btn btn-ghost back-btn">Back to home</a>
  </div>
</div>

<style>
  .confirm-page {
    min-height: 100vh; display: flex; align-items: center;
    justify-content: center; padding: 24px;
  }

  .confirm-card {
    max-width: 420px; width: 100%; text-align: center;
    background: var(--color-surface); border: 1px solid var(--color-border);
    border-radius: var(--radius-lg); padding: 48px 40px;
  }

  .check {
    width: 56px; height: 56px; border-radius: 50%;
    background: rgba(34,197,94,0.15); border: 1px solid rgba(34,197,94,0.3);
    color: var(--color-success); font-size: 1.5rem; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 20px;
  }

  h1 { font-size: var(--text-xl); font-weight: 700; margin-bottom: 12px; }
  p { color: var(--color-text-muted); font-size: var(--text-sm); line-height: 1.6; }
  .sub { margin-top: 8px; }
  .back-btn { margin-top: 32px; }
</style>
