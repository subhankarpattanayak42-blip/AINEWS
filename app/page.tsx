"use client";

import React, { useEffect, useState } from 'react';
import { Swimlane } from './components/Swimlane';
import { Tweet } from './data/mock';

export default function Home() {
  const [twitterTweets, setTwitterTweets] = useState<Tweet[]>([]);
  const [redditTweets, setRedditTweets] = useState<Tweet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRss() {
      try {
        setLoading(true);
        const res = await fetch('/api/rss');
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Failed to fetch RSS data');
        }
        const data = await res.json();

        // Handle both old array format (fallback) and new object format
        if (Array.isArray(data)) {
          setTwitterTweets(data);
          setRedditTweets([]);
        } else {
          setTwitterTweets(data.twitter || []);
          setRedditTweets(data.reddit || []);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load latest updates from smol.ai feed.');
      } finally {
        setLoading(false);
      }
    }

    fetchRss();
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="max-w-[1600px] mx-auto h-[calc(100vh-8rem)]">
        <h1 className="text-3xl font-bold mb-8 text-center text-blue-400">AI Community Updates (via RSS)</h1>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
          </div>
        ) : error ? (
          <div className="text-center text-red-400 p-8 border border-red-500/30 rounded-xl bg-red-500/10">
            <p>{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-slate-800 rounded hover:bg-slate-700 transition"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
            <Swimlane title="Key Twitter Updates" tweets={twitterTweets} />
            <Swimlane title="Reddit Discussion" tweets={redditTweets} />
          </div>
        )}
      </div>

      <footer className="max-w-[1600px] mx-auto mt-8 pt-6 border-t border-slate-800 text-center text-slate-500 text-sm pb-8">
        <p className="mb-2">
          Data sourced from <a href="https://news.smol.ai/rss.xml" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">smol.ai RSS Feed</a> •
          Full details available at <a href="https://news.smol.ai/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">news.smol.ai</a>
        </p>
        <p>
          Designed by <span className="font-bold text-slate-400">Subhankar Pattanayak</span>, <span className="font-bold text-blue-400">TechSambad</span>
        </p>
      </footer>
    </div>
  );
}
