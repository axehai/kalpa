// Sends an invite request without leaving the page. It says "sent" only after the address has been saved.
{
  const form = document.getElementById('invite'), hint = document.getElementById('hint'), button = form.querySelector('button'), more = document.querySelector('footer .get');
  const before = hint.innerHTML, still = matchMedia('(prefers-reduced-motion: reduce)');
  const refused = {
    address: 'That doesn’t look like an email address. Please check it.',
    full: 'There have been too many requests today. Please try again tomorrow or write to axehai25@gmail.com.',
  };
  // The app's tick as short pen strokes: a path and its width.
  const TICK = [['M4.90,18.40 L5.50,19.01', 2.36], ['M5.50,19.01 L6.10,19.61', 2.47], ['M6.10,19.61 L6.71,20.21', 2.58], ['M6.71,20.21 L7.31,20.82', 2.69], ['M7.31,20.82 L7.91,21.45', 2.81], ['M7.91,21.45 L8.50,22.10', 2.94], ['M8.50,22.10 L9.09,22.78', 3.07], ['M9.09,22.78 L9.67,23.49', 3.21], ['M9.67,23.49 L10.26,24.21', 3.36], ['M10.26,24.21 L10.84,24.94', 3.52], ['M10.84,24.94 L11.42,25.68', 3.67], ['M11.42,25.68 L12.00,26.40', 3.82], ['M12.00,26.40 L12.78,25.26', 3.87], ['M12.78,25.26 L13.55,24.11', 3.81], ['M13.55,24.11 L14.32,22.97', 3.75], ['M14.32,22.97 L15.10,21.83', 3.69], ['M15.10,21.83 L15.89,20.70', 3.62], ['M15.89,20.70 L16.70,19.60', 3.54], ['M16.70,19.60 L17.53,18.51', 3.45], ['M17.53,18.51 L18.37,17.44', 3.36], ['M18.37,17.44 L19.22,16.38', 3.26], ['M19.22,16.38 L20.10,15.33', 3.15], ['M20.10,15.33 L20.99,14.30', 3.02], ['M20.99,14.30 L21.90,13.30', 2.88], ['M21.90,13.30 L22.84,12.33', 2.71], ['M22.84,12.33 L23.81,11.38', 2.51], ['M23.81,11.38 L24.81,10.46', 2.3], ['M24.81,10.46 L25.81,9.54', 2.07], ['M25.81,9.54 L26.81,8.63', 1.84], ['M26.81,8.63 L27.80,7.70', 1.61]];
  button.innerHTML = '<span class="word">Send</span>'
    + '<svg class="letter" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v11.5H3z"/><path class="flap" d="M3 7l9 7 9-7"/></svg>'
    + `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true">${TICK.map(([d, width], n) => `<path d="${d}" stroke-width="${width}" style="--n:${n}"/>`).join('')}</svg>`;

  const wait = ms => new Promise(done => setTimeout(done, ms));
  const show = (state, name) => {
    button.className = `get ${state}`;
    button.setAttribute('aria-label', name);
    button.disabled = form.email.readOnly = state != '';
  };
  const say = async text => {
    hint.style.opacity = 0;
    await wait(still.matches ? 0 : 200);
    hint.className = 'said';
    hint.textContent = text;
    hint.style.opacity = '';
  };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const email = form.email.value.trim();
    hint.className = 'quiet';
    hint.innerHTML = before;
    show('sending', 'Sending');
    let why;
    try {
      const [reply] = await Promise.all([
        fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)), signal: AbortSignal.timeout(20000) }),
        wait(600),
      ]);
      const result = await reply.json();
      why = result.why;
      if (!result.saved) throw new Error('not saved');
    } catch {
      show('', 'Send');
      say(refused[why] || 'That didn’t send. Please try again or write to axehai25@gmail.com.');
      return;
    }
    more.hidden = true;
    show('sent', 'Sent');
    await wait(still.matches ? 0 : 900);
    say(`Thanks. I’ll write to ${email} when you can try Kalpa.`);
  });
  more.addEventListener('click', () => setTimeout(() => form.email.focus({ preventScroll: true })));
}
