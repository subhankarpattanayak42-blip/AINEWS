import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function extractTweetsFromSection(htmlContent: string, sectionHeaderRegex: RegExp, defaultAuthor: string, defaultHandle: string, idPrefix: string): any[] {
    const recapMatch = htmlContent.match(sectionHeaderRegex);

    if (!recapMatch) {
        return [];
    }

    const recapSection = recapMatch[1];
    const loadedTweets: any[] = [];
    let idCounter = 1;

    // Split content by potential headers or lists
    const parts = recapSection.split(/(<p><strong>.*?<\/strong>.*?<\/p>|<ul>[\s\S]*?<\/ul>)/g);
    let currentTopic = "General Updates";

    for (let part of parts) {
        part = part.trim();
        if (!part) continue;

        // If it's a header, set current topic
        if (part.startsWith('<p><strong>')) {
            const topicMatch = part.match(/<strong>(.*?)<\/strong>/);
            if (topicMatch) {
                let topicText = topicMatch[1].replace(/<[^>]+>/g, '').trim();
                topicText = topicText.replace(/\(Activity: \d+\)$/, '').trim();
                currentTopic = topicText;
            }
        }
        // If it's a list, parse items and assign current topic
        else if (part.startsWith('<ul>')) {
            const listRegex = /<li>([\s\S]*?)<\/li>/g;
            let match;

            while ((match = listRegex.exec(part)) !== null) {
                const liContent = match[1];
                let textContent = liContent.replace(/<[^>]+>/g, '').trim();
                textContent = textContent.replace(/\s+/g, ' ');

                let handle = defaultHandle;
                let authorName = defaultAuthor;
                let url = "";

                // Try to find specific links
                // 1. Check for Twitter/X links
                const twitterLinkMatch = liContent.match(/href="(https:\/\/(?:twitter|x)\.com\/([^\/"]+)\/status\/[^\/"]+)"/);
                // 2. Check for Reddit links
                const redditLinkMatch = liContent.match(/href="(https:\/\/(?:www\.)?reddit\.com\/r\/([^\/"]+)\/comments\/[^\/"]+)"/);
                // 3. Fallback to any first link
                const anyLinkMatch = liContent.match(/href="([^"]+)"/);

                if (twitterLinkMatch) {
                    url = twitterLinkMatch[1];
                    const extractedHandle = twitterLinkMatch[2];
                    if (extractedHandle && extractedHandle.toLowerCase() !== 'intent') {
                        handle = '@' + extractedHandle;
                        authorName = extractedHandle;
                    }
                }
                else if (redditLinkMatch && defaultAuthor === "Reddit") {
                    url = redditLinkMatch[1];
                    authorName = `r/${redditLinkMatch[2]}`;
                    handle = `r/${redditLinkMatch[2]}`;
                }
                else if (anyLinkMatch) {
                    url = anyLinkMatch[1];
                }

                if (textContent.length > 0) {
                    loadedTweets.push({
                        id: `${idPrefix}-${idCounter++}`,
                        author: {
                            name: authorName,
                            handle: handle,
                            avatar: defaultAuthor === "Reddit" ? "https://www.redditstatic.com/desktop2x/img/favicon/apple-icon-57x57.png" : "https://news.smol.ai/favicon.ico"
                        },
                        text: textContent,
                        timestamp: "Latest Issue",
                        stats: {
                            replies: 0,
                            retweets: 0,
                            likes: 0
                        },
                        isRead: false,
                        topic: currentTopic,
                        url: url
                    });
                }
            }
        }
    }

    return loadedTweets;
}

export async function GET() {
    try {
        const response = await fetch('https://news.smol.ai/rss.xml', { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`Failed to fetch RSS feed: ${response.status}`);
        }
        const xmlText = await response.text();

        const itemMatch = xmlText.match(/<item>([\s\S]*?)<\/item>/);
        if (!itemMatch) {
            return NextResponse.json({ error: 'No items found in RSS feed' }, { status: 500 });
        }
        const itemContent = itemMatch[1];

        let htmlContentMatch = itemContent.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/);
        if (!htmlContentMatch) {
            htmlContentMatch = itemContent.match(/<description>([\s\S]*?)<\/description>/);
        }

        if (!htmlContentMatch) {
            return NextResponse.json({ error: 'No content found in latest item' }, { status: 500 });
        }

        let htmlContent = htmlContentMatch[1]
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'");

        // Extract Twitter Recap
        const twitterRegex = /<h1>AI Twitter Recap<\/h1>([\s\S]*?)(?:<hr>|<h1>|$)/i;
        const twitterTweets = extractTweetsFromSection(htmlContent, twitterRegex, "AI News", "@smol_ai", "twitter");

        // Extract Reddit Recap
        const redditRegex = /<h1>AI Reddit Recap<\/h1>([\s\S]*?)(?:<hr>|<h1>|$)/i;
        const redditTweets = extractTweetsFromSection(htmlContent, redditRegex, "Reddit", "r/MachineLearning", "reddit");

        return NextResponse.json({
            twitter: twitterTweets,
            reddit: redditTweets
        });

    } catch (error) {
        console.error('RSS Fetch error:', error);
        return NextResponse.json({ error: 'Failed to fetch RSS feed', details: String(error) }, { status: 500 });
    }
}
