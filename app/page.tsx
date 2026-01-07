"use client";

import { useEffect, useState } from 'react';
import { Topic, TrendsData } from '@/lib/types';

export default function Home() {
  const [data, setData] = useState<TrendsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [topStories, setTopStories] = useState<{ title: string, summary: string }[] | null>(null);
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async (withSummary = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/trends');
      if (!res.ok) throw new Error('Failed to fetch trends');
      const jsonData: TrendsData = await res.json();
      setData(jsonData);

      if (withSummary) {
        generateSummary(jsonData.items.map(i => i.title));
      }
    } catch (err) {
      setError('データの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const generateSummary = async (titles: string[]) => {
    setSummaryLoading(true);
    try {
      const res = await fetch('/api/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titles })
      });
      const json = await res.json();
      if (json.topStories) setTopStories(json.topStories);
      if (json.topics) setTopics(json.topics);
    } catch (err) {
      console.error("Summary failed", err);
    } finally {
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    fetchData(false);
  }, []);

  const handleRefresh = () => {
    fetchData(true);
  };

  // Helper to find link for a title
  const getLink = (title: string) => {
    return data?.items.find(i => i.title.includes(title) || title.includes(i.title))?.link || '#';
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans flex flex-col">

      {/* Header Bar */}
      <header className="flex justify-between items-center px-4 py-2 border-b border-[var(--border)] sticky top-0 bg-[var(--background)] z-50">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-black tracking-tighter uppercase whitespace-nowrap">Today's Air</h1>
          <span className="text-xs font-mono opacity-50 hidden sm:inline-block">
            {new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' })}
          </span>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading || summaryLoading}
          className="text-xs font-bold uppercase tracking-widest hover:bg-[var(--foreground)] hover:text-[var(--background)] px-4 py-2 transition-colors border border-[var(--border)]"
        >
          {loading ? 'Reading...' : 'Update'}
        </button>
      </header>

      {/* Hero Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 flex-grow">

        {/* Main Content (Left) */}
        <div className="lg:col-span-9 border-r border-[var(--border)] flex flex-col">

          {/* Top Stories Section (3 Stories) */}
          <div className="border-b border-[var(--border)] min-h-[50vh]">
            {topStories ? (
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border)] h-full">
                {topStories.map((story, i) => (
                  <a key={i} href={getLink(story.title)} target="_blank" rel="noopener noreferrer" className="block p-4 md:p-6 hover:bg-[var(--foreground)] hover:text-[var(--background)] transition-colors group h-full flex flex-col justify-between">
                    <div>
                      <h2 className="text-xs font-bold uppercase mb-3 text-[var(--accent)] group-hover:text-[var(--background)] tracking-widest border-b border-[var(--accent)] group-hover:border-[var(--background)] inline-block pb-1">
                        Story {String(i + 1).padStart(2, '0')}
                      </h2>
                      <h3 className="text-xl md:text-2xl font-black leading-tight mb-4 line-clamp-3">
                        {story.title}
                      </h3>
                    </div>
                    <p className="text-sm font-bold opacity-70 group-hover:opacity-100 leading-relaxed mt-auto line-clamp-6">
                      {story.summary}
                    </p>
                  </a>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center h-full flex items-center justify-center">
                <h2 className="text-4xl md:text-6xl font-black leading-none tracking-tighter opacity-10 uppercase animate-pulse">
                  {summaryLoading ? "Reading articles..." : "Press Update"}
                </h2>
              </div>
            )}
          </div>

          {/* Trend Matrix */}
          <div className="flex-grow p-4 md:p-8">
            {!topics && !summaryLoading && (
              <div className="flex flex-wrap gap-2 opacity-20 grayscale">
                {data?.keywords.slice(0, 30).map((kw) => (
                  <span key={kw.word} className="text-xl font-bold">{kw.word}</span>
                ))}
              </div>
            )}

            {topics && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {topics.map((topic, i) => (
                  <div key={i} className="border-t border-[var(--border)] pt-4 first:border-t-0">
                    <h3 className="text-xs font-black uppercase mb-2 text-[var(--accent)]">{topic.heading}</h3>
                    <div className="text-base font-bold leading-relaxed">
                      {topic.keywords.map((word, j) => (
                        <span key={word}>
                          <span className="hover:underline cursor-default decoration-[var(--accent)]">
                            {word}
                          </span>
                          {j < topic.keywords.length - 1 && <span className="opacity-30 mx-2">、</span>}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar (Right) */}
        <div className="lg:col-span-3 bg-[var(--background)]">
          <div className="sticky top-16">
            <h3 className="p-4 border-b border-[var(--border)] text-xs font-black uppercase tracking-widest bg-[var(--foreground)] text-[var(--background)]">Top 10 Sources</h3>
            <ul className="divide-y divide-[var(--border)]">
              {data?.items.slice(0, 10).map((item, i) => (
                <li key={item.link}>
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="block p-3 hover:bg-[var(--accent)] hover:text-black transition-colors group">
                    <div className="flex items-center gap-2 w-full">
                      <span className="font-mono text-xs font-bold opacity-50 bg-[var(--foreground)] text-[var(--background)] px-1 py-0.5 shrink-0">
                        {(i + 1).toString().padStart(2, '0')}
                      </span>
                      <h4 className="text-xs font-bold leading-none truncate flex-1 min-w-0">
                        {item.title}
                      </h4>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>

      {error && <div className="fixed bottom-0 left-0 w-full bg-red-600 text-white text-xs font-mono p-2 text-center">{error}</div>}

    </main>
  );
}
