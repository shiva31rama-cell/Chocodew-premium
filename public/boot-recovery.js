(() => {
  // Startup guard: show a useful recovery screen only after a realistic module-load window.
  // A short timeout can flash an error on slower phones or first-time Vite loads.
  const STARTUP_TIMEOUT = 8000;

  const showStartupError = (reason = 'The menu could not start.') => {
    const root = document.getElementById('root');
    if (!root || root.childElementCount > 0) return;
    root.innerHTML = `
      <main style="min-height:100vh;display:grid;place-items:center;padding:24px;background:#f8f1e9;font-family:system-ui,-apple-system,sans-serif;color:#321408">
        <section style="width:min(560px,100%);padding:32px 24px;text-align:center;background:#fffdfa;border:1px solid #eadbca;border-radius:24px;box-shadow:0 18px 50px rgba(45,20,10,.12)">
          <div style="font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#c98242">Chocodew · The Bakeshop</div>
          <h1 style="margin:12px 0 8px;font-size:28px">The menu didn't start</h1>
          <p style="margin:0 auto 8px;max-width:460px;line-height:1.6;color:#75675f">${reason}</p>
          <p style="margin:0 auto 22px;max-width:460px;line-height:1.6;color:#75675f">If you are running the project locally, make sure the Vite terminal is still running and open the address shown there.</p>
          <button id="chocodew-retry" style="border:0;border-radius:12px;padding:12px 18px;background:#54210e;color:#fff7ef;font-weight:800;cursor:pointer">Reload menu</button>
        </section>
      </main>`;
    document.getElementById('chocodew-retry')?.addEventListener('click', () => window.location.reload());
  };

  const checkMount = () => {
    const root = document.getElementById('root');
    if (root && root.childElementCount === 0) {
      showStartupError('The React app did not mount. This usually means the local Vite module did not load or the browser blocked it.');
    }
  };

  window.addEventListener('error', () => window.setTimeout(checkMount, 120));
  window.addEventListener('unhandledrejection', () => window.setTimeout(checkMount, 120));
  window.setTimeout(checkMount, STARTUP_TIMEOUT);
})();
