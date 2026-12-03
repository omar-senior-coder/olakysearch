export default async function handler(req, res) {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'اكتب كلمة للبحث' });

  // قائمة بأسرع سيرفرات SearXNG العامة كبدائل احتياطية
  const instances = [
    process.env.SEARXNG_URL,
    'https://search.utilibre.org',
    'https://shrt.win',
    'https://searx.ononoki.org'
  ].filter(Boolean);

  for (const baseUrl of instances) {
    try {
      const response = await fetch(`${baseUrl}/search?q=${encodeURIComponent(q)}&format=json`, {
        headers: { 'User-Agent': 'Mozilla/5.0' }
      });
      if (response.ok) {
        const data = await response.json();
        return res.status(200).json(data);
      }
    } catch (error) {
      continue; // يجرب السيرفر التالي تلقائياً إذا تعطل الأول
    }
  }

  return res.status(500).json({ error: 'تعذر الاتصال بسيرفرات البحث حالياً' });
}
