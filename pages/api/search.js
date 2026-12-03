export default async function handler(req, res) {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'اكتب كلمة للبحث' });

  // قائمة سيرفرات تدعم صيغة JSON بشكل مفتوح
  const instances = [
    process.env.SEARXNG_URL,
    'https://searx.be',
    'https://paulgo.io',
    'https://priv.au',
    'https://opnxng.com',
    'https://search.sapti.me'
  ].filter(Boolean);

  for (const baseUrl of instances) {
    try {
      const cleanUrl = baseUrl.replace(/\/$/, '');
      const response = await fetch(`${cleanUrl}/search?q=${encodeURIComponent(q)}&format=json`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json'
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (data && data.results && data.results.length > 0) {
          return res.status(200).json(data);
        }
      }
    } catch (error) {
      continue;
    }
  }

  // حل احتياطي فوري (DuckDuckGo API) لضمان عدم توقف الموقع أبداً
  try {
    const ddgRes = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1`);
    const ddgData = await ddgRes.json();
    const fallbackResults = (ddgData.RelatedTopics || [])
      .filter(item => item.FirstURL && item.Text)
      .map(item => ({
        title: item.Text.split(' - ')[0] || item.Text,
        url: item.FirstURL,
        content: item.Text
      }));
    if (fallbackResults.length > 0) {
      return res.status(200).json({ results: fallbackResults });
    }
  } catch (e) {}

  return res.status(500).json({ error: 'تعذر الاتصال بسيرفرات البحث حالياً' });
}
