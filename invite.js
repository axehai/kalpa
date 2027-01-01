// Sends an invite request without leaving the page. It says "sent" only after the address has been saved.
{
  const form = document.getElementById('invite'), answer = document.getElementById('answer'), button = form.querySelector('button'), more = document.querySelector('footer .get');
  const refused = {
    address: 'That doesn’t look like an email address. Please check it.',
    full: 'There have been too many requests today. Please try again tomorrow or write to axehai25@gmail.com.',
  };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const email = form.email.value.trim();
    button.disabled = true;
    button.textContent = 'Sending';
    answer.textContent = '';
    let why;
    try {
      const reply = await fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)), signal: AbortSignal.timeout(20000) });
      const result = await reply.json();
      why = result.why;
      if (!result.saved) throw new Error('not saved');
      form.hidden = more.hidden = true;
      answer.className = 'sent';
      answer.textContent = `Thanks. I’ll write to ${email} when you can try Kalpa.`;
    } catch {
      button.disabled = false;
      button.textContent = 'Send';
      answer.textContent = refused[why] || 'That didn’t send. Please try again or write to axehai25@gmail.com.';
    }
  });
  more.addEventListener('click', () => setTimeout(() => form.email.focus({ preventScroll: true })));
}
