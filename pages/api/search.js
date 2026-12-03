export default async function handler(req, res) {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'اكتب كلمة للبحث' });

  try {
    // استخدام محرك DuckDuckGo مباشرة لجلب النتائج بصيغة برمجية نظيفة وآمنة
    const response = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
      }
    });

    const html = await response.text();
    
    // استخراج النتائج من الصفحة برمجياً
    const results = [];
    const regex = /<a class="result__snippet"[\s\S]*?>([\s\S]*?)<\/a>[\s\S]*?<a class="result__url" href="([\s\S]*?)"/g;
    
    // استخراج العناوين والروابط بشكل مبسط ودقيق
    const titleRegex = /<a class="result__title"[\s\S]*?>([\s\S]*?)<\/a>/g;
    const snippetRegex = /<a class="result__snippet"[\s\S]*?>([\s\S]*?)<\/a>/g;
    const urlRegex = /class="result__url"[^>]*href="([^"]+)"/g;

    let titles = [...html.matchAll(titleRegex)].map(m => m[1].replace(/<[^>]*>?/gm, '').trim());
    let snippets = [...html.matchAll(snippetRegex)].map(m => m[1].replace(/<[^>]*>?/gm, '').trim());
    let urls = [...html.matchAll(urlRegex)].map(m => m[1]);

    for (let i = 0; i < titles.length; i++) {
      if (titles[i] && urls[i]) {
        results.push({
          title: titles[i],
          url: urls[i],
          content: snippets[i] || 'لا توجد تفاصيل متاحة'
        });
      }
    }

    if (results.length > 0) {
      return res.status(200).json({ results });
    } else {
      // طريقة بديلة سريعة إذا لم تنجح المطابقة
      return res.status(200).json({
        results: [
          {
            title: `نتائج البحث عن: ${q}`,
            url: `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`,
            content: 'اضغط لعرض النتائج مباشرة من محرك البحث.'
          }
        ]
      });
    }

  } catch (error) {
    return res.status(500).json({ error: 'تعذر الاتصال بسيرفرات البحث حالياً' });
  }
}
