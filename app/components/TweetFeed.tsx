import React, { useEffect, useState } from 'react';
import { Tweet } from '../data/mock';
import { Swimlane } from './Swimlane';

interface TweetFeedProps {
    handle: string;
}

export const TweetFeed: React.FC<TweetFeedProps> = ({ handle }) => {
    const [tweets, setTweets] = useState<Tweet[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;

        async function fetchTweets() {
            try {
                setLoading(true);
                setError(null);

                // Use the API route which fetches from RapidAPI
                const res = await fetch(`/api/tweets?user=${handle}`);

                if (!res.ok) {
                    // If rate controlled, maybe show a specific message
                    if (res.status === 429) throw new Error('Rate limit exceeded');
                    throw new Error('Failed to fetch');
                }

                const data = await res.json();

                if (mounted) {
                    setTweets(data);
                }
            } catch (err) {
                if (mounted) {
                    console.error(`Error fetching for ${handle}:`, err);
                    setError(err instanceof Error ? err.message : 'Unknown error');
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        fetchTweets();

        return () => {
            mounted = false;
        };
    }, [handle]);

    if (loading) {
        return (
            <div className="flex flex-col h-full bg-slate-900 rounded-xl p-4 w-full border border-slate-800 shadow-xl min-h-[300px]">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <span className="text-blue-500">#</span> {handle}
                </h2>
                <div className="flex-1 flex justify-center items-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col h-full bg-slate-900 rounded-xl p-4 w-full border border-slate-800 shadow-xl min-h-[300px]">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <span className="text-blue-500">#</span> {handle}
                </h2>
                <div className="flex-1 flex flex-col justify-center items-center text-red-400 p-4 text-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-4 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded border border-slate-600 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    // Reuse the Swimlane component specifically because it handles the list rendering nicely
    // But we might want to ensure Swimlane component itself is generic enough.
    // The current Swimlane takes `title` and `tweets`.
    return <Swimlane title={handle} tweets={tweets} />;
};
