const longUrl = document.getElementById('longUrl');
const shortenBtn = document.getElementById('shortenBtn');
const message = document.getElementById('message');
const result = document.getElementById('result');
const shortLink = document.getElementById('shortLink');
const copyBtn = document.getElementById('copyBtn');

shortenBtn.addEventListener('click', async () => {
  message.textContent = '';
  result.classList.add('hidden');

  try {
    const res = await fetch('/api/shorten', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalUrl: longUrl.value.trim() })
    });
    const data = await res.json();

    if (!res.ok) {
      message.textContent = data.error || 'Unable to shorten the URL';
      return;
    }

    shortLink.href = data.shortUrl;
    shortLink.textContent = data.shortUrl;
    result.classList.remove('hidden');
  } catch (error) {
    message.textContent = 'Server is unavailable';
    console.error(error);
  }
});

copyBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(shortLink.textContent);
  copyBtn.textContent = 'Copied!';
});