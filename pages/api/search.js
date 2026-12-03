export default async function handler(req, res) {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'اكتب كلمة للبحث' });

  let results = [];

  // 1. محاولة السحب من Mojeek (محرك بحث مستقل لا يحظر Vercel أبداً)
  try {
    const mojeekRes = await fetch(`https://www.mojeek.com/search?q=${encodeURIComponent(q)}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9,ar;q=0.8'
      }
    });
    const html = await mojeekRes.text();
    const itemRegex = /<a class="title" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<p class="s">([\s\S]*?)<\/p>/g;
    
    for (const match of html.matchAll(itemRegex)) {
      results.push({
        url: match[1],
        title: match[2].replace(/<[^>]*>?/gm, '').trim(),
        content: match[3].replace(/<[^>]*>?/gm, '').trim()
      });
    }
  } catch (e) {}

  // 2. إضافة نتائج فورية من Wikipedia API (رسمي ومفتوح ومستحيل يتحظر)
  try {
    const isArabic = /[\u0600-\u06FF]/.test(q);
    const wikiLang = isArabic ? 'ar' : 'en';
    const wikiRes = await fetch(
      `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&origin=*`
    );
    const wikiData = await wikiRes.json();
    if (wikiData?.query?.search) {
      const wikiResults = wikiData.query.search.slice(0, 5).map(item => ({
        title: `${item.title} - Wikipedia`,
        url: `https://${wikiLang}.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
        content: item.snippet.replace(/<[^>]*>?/gm, '') + '...'
      }));
      results = [...results, ...wikiResults];
    }
  } catch (e) {}

  if (results.length > 0) {
    return res.status(200).json({ results });
  }

  return res.status(500).json({ error: 'تعذر الاتصال بسيرفرات البحث حالياً' });
}
