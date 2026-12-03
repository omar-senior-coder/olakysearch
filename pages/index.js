import Head from 'next/head';

export default function Home() {
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', backgroundColor: '#0f172a', color: '#f8fafc', minHeight: '100vh', padding: '20px' }}>
      <Head>
        <title>Olaky Search</title>
      </Head>

      <div style={{ maxWidth: '850px', margin: '0 auto', paddingTop: '40px' }}>
        <h1 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '25px', color: '#38bdf8' }}>
          Olaky Search
        </h1>

        {/* محرك بحث جوجل الرسمي المجاني المدمج */}
        <div style={{ background: '#1e293b', padding: '25px', borderRadius: '12px', border: '1px solid #334155' }}>
          <script async src="https://cse.google.com/cse.js?cx=960faec7e7bf44a37"></script>
          <div className="gcse-search"></div>
        </div>
      </div>
    </div>
  );
}
