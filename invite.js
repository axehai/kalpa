// Sends an invite request without leaving the page. It says "sent" only after the address has been saved.
{
  const form = document.getElementById('invite'), answer = document.getElementById('answer'), button = form.querySelector('button'), more = document.querySelector('footer .get');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const email = form.email.value.trim();
    button.disabled = true;
    button.textContent = 'Sending';
    answer.textContent = '';
    try {
      const reply = await fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)), signal: AbortSignal.timeout(20000) });
      if (!(await reply.json()).saved) throw new Error('not saved');
      form.hidden = more.hidden = true;
      answer.className = 'sent';
      answer.textContent = `I’ve got your request. I’ll write to ${email}.`;
    } catch {
      button.disabled = false;
      button.textContent = 'Send';
      answer.textContent = 'That didn’t reach me. Please try again or write to axehai25@gmail.com.';
    }
  });
  more.addEventListener('click', () => setTimeout(() => form.email.focus({ preventScroll: true })));
}
