export default async function handler(req, res) {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Please enter a search query' });

  try {
    // استخدام محرك DuckDuckGo الفوري المخصص للبرمجيات بدون حظر
    const response = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`);
    const data = await response.json();

    let results = [];

    // جلب النتائج المرتبطة
    if (data.RelatedTopics && data.RelatedTopics.length > 0) {
      results = data.RelatedTopics
        .filter(item => item.FirstURL && item.Text)
        .map(item => ({
          title: item.Text.split(' - ')[0] || item.Text,
          url: item.FirstURL,
          content: item.Text
        }));
    }

    // إذا لم تتوفر نتائج، نجلب نتيجة مباشرة من ويكيبيديا الإنجليزية
    if (results.length === 0) {
      const wikiRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&origin=*`);
      const wikiData = await wikiRes.json();
      if (wikiData?.query?.search) {
        results = wikiData.query.search.slice(0, 6).map(item => ({
          title: item.title,
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
          content: item.snippet.replace(/<[^>]*>?/gm, '') + '...'
        }));
      }
    }

    if (results.length > 0) {
      return res.status(200).json({ results });
    } else {
      return res.status(200).json({
        results: [
          {
            title: `Search results for: ${q}`,
            url: `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
            content: 'Click here to view direct search results on the web.'
          }
        ]
      });
    }

  } catch (error) {
    return res.status(500).json({ error: 'Failed to connect to search services' });
  }
}
