// Sends an invite request without leaving the page. It says "sent" only after the address has been saved.
{
  const form = document.getElementById('invite'), hint = document.getElementById('hint'), button = form.querySelector('button'), more = document.querySelector('footer .get');
  const before = hint.innerHTML, still = matchMedia('(prefers-reduced-motion: reduce)');
  const refused = {
    address: 'That doesn’t look like an email address. Please check it.',
    full: 'There have been too many requests today. Please try again tomorrow or write to axehai25@gmail.com.',
  };
  button.innerHTML = '<span class="word">Send</span>'
    + '<svg class="letter" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v11.5H3z"/><path class="flap" d="M3 7l9 7 9-7"/></svg>';
  // The calendar's own tick, so its shape is kept in one place.
  const mark = document.querySelector('#row svg').cloneNode(true);
  mark.setAttribute('class', 'mark');
  [...mark.children].forEach((stroke, n) => stroke.style.setProperty('--n', n));
  button.append(mark);

  const wait = ms => new Promise(done => setTimeout(done, ms));
  const show = (state, name) => {
    button.className = `get ${state}`;
    button.setAttribute('aria-label', name);
    button.disabled = form.email.readOnly = state != '';
  };
  const say = async (text, address) => {
    hint.style.opacity = 0;
    await wait(still.matches ? 0 : 200);
    hint.className = 'said';
    hint.textContent = text;
    if (address) hint.append(Object.assign(document.createElement('small'), { textContent: address }));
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
    say('Got it. I’ll email you when you can try Kalpa.', email);
  });
  more.addEventListener('click', () => setTimeout(() => form.email.focus({ preventScroll: true })));
}
