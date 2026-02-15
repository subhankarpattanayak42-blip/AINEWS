import React from 'react';
import { Tweet } from '../data/mock';

interface SwimlaneProps {
    title: string;
    tweets: Tweet[];
}

export const Swimlane: React.FC<SwimlaneProps> = ({ title, tweets }) => {
    // Group tweets by topic
    const groupedTweets: { [key: string]: Tweet[] } = {};

    tweets.forEach(tweet => {
        const topic = tweet.topic || 'General Updates';
        if (!groupedTweets[topic]) {
            groupedTweets[topic] = [];
        }
        groupedTweets[topic].push(tweet);
    });

    // Get topics in order of appearance (using Set to maintain order)
    const topics = Array.from(new Set(tweets.map(t => t.topic || 'General Updates')));

    const handleCardClick = (url?: string) => {
        if (url) {
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-900 rounded-xl p-4 w-full border border-slate-800 shadow-xl overflow-hidden">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2 shrink-0">
                <span className="text-blue-500">#</span> {title}
            </h2>
            <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                {tweets.length === 0 ? (
                    <p className="text-slate-500 text-center italic py-8">No updates available</p>
                ) : (
                    topics.map((topic) => (
                        <div key={topic} className="mb-6">
                            <div className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur py-2 mb-2 border-b border-slate-800">
                                <h3 className="text-sm font-semibold text-blue-400 uppercase tracking-wider">
                                    {topic}
                                </h3>
                            </div>
                            <div className="space-y-4">
                                {groupedTweets[topic].map((tweet) => (
                                    <div
                                        key={tweet.id}
                                        onClick={() => handleCardClick(tweet.url)}
                                        className={`bg-slate-800 p-4 rounded-xl border transition-all hover:border-blue-500/50 ${tweet.isRead ? 'border-slate-700 opacity-75' : 'border-slate-600'} ${tweet.url ? 'cursor-pointer hover:bg-slate-800/80 active:scale-[0.99] transform' : ''}`}
                                    >
                                        <div className="flex items-start gap-3">
                                            {tweet.author.avatar && (
                                                <img
                                                    src={tweet.author.avatar}
                                                    alt={tweet.author.name}
                                                    className="w-10 h-10 rounded-full bg-slate-700 object-cover"
                                                />
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-1">
                                                    <div className="flex items-center gap-2 overflow-hidden">
                                                        <span className="font-bold text-white truncate hover:underline">{tweet.author.name}</span>
                                                        <span className="text-sm text-slate-400 truncate">{tweet.author.handle}</span>
                                                    </div>
                                                </div>
                                                <p className="text-slate-200 text-sm leading-relaxed mb-3 whitespace-pre-wrap">{tweet.text}</p>

                                                <div className="flex items-center justify-between text-slate-400 text-xs mt-2 pt-2 border-t border-slate-700/50">
                                                    <div className="flex items-center gap-1 hover:text-blue-400 transition-colors">
                                                        <span>💬</span> {tweet.stats.replies}
                                                    </div>
                                                    <div className="flex items-center gap-1 hover:text-green-400 transition-colors">
                                                        <span>Yz</span> {tweet.stats.retweets}
                                                    </div>
                                                    <div className="flex items-center gap-1 hover:text-red-400 transition-colors">
                                                        <span>❤️</span> {tweet.stats.likes}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
