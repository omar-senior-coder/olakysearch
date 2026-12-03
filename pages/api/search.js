import { useState } from 'react';
import Head from 'next/head';

export default function Home() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    
    try {
      // البحث المباشر السريع والمستقر
      const res = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1`);
      const data = await res.json();
      
      let items = [];
      if (data.RelatedTopics && data.RelatedTopics.length > 0) {
        items = data.RelatedTopics
          .filter(item => item.FirstURL && item.Text)
          .map(item => ({
            title: item.Text.split(' - ')[0] || item.Text,
            url: item.FirstURL,
            content: item.Text
          }));
      }

      if (items.length === 0) {
        items = [{
          title: `Search results for: ${query}`,
          url: `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
          content: 'Click to view full search results on DuckDuckGo.'
        }];
      }

      setResults(items);
    } catch (err) {
      setError('Search failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', backgroundColor: '#0f172a', color: '#f8fafc', minHeight: '100vh', padding: '20px' }}>
      <Head>
        <title>Olaky Search</title>
      </Head>

      <div style={{ maxWidth: '750px', margin: '0 auto', paddingTop: results.length ? '20px' : '120px' }}>
        <h1 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '25px', color: '#38bdf8' }}>
          Olaky Search
        </h1>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the web privately..."
            style={{ flex: 1, padding: '14px 20px', borderRadius: '10px', border: '1px solid #334155', backgroundColor: '#1e293b', color: '#fff', fontSize: '16px', outline: 'none' }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{ padding: '14px 28px', borderRadius: '10px', border: 'none', backgroundColor: '#0284c7', color: '#fff', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {error && <p style={{ color: '#f87171', textAlign: 'center' }}>{error}</p>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {results.map((item, idx) => (
            <div key={idx} style={{ backgroundColor: '#1e293b', padding: '18px', borderRadius: '10px', border: '1px solid #334155' }}>
              <a href={item.url} target="_blank" rel="noreferrer" style={{ color: '#38bdf8', fontSize: '18px', fontWeight: 'bold', textDecoration: 'none' }}>
                {item.title}
              </a>
              <div style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 8px', wordBreak: 'break-all' }}>
                {item.url}
              </div>
              <p style={{ color: '#cbd5e1', fontSize: '15px', margin: 0, lineHeight: '1.5' }}>
                {item.content}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
