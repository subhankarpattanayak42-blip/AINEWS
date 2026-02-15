import { NextResponse } from 'next/server';
import tweetsData from '../../data/tweets.json';

export const dynamic = 'force-dynamic';

// Type assertion for the imported JSON to match our generic structure
const CACHED_TWEETS = tweetsData as { [key: string]: any[] };

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const user = searchParams.get('user');

    if (!user) {
        return NextResponse.json({ error: 'User parameter is required' }, { status: 400 });
    }

    // Normalize handle
    const handle = user.toLowerCase();

    // Check if we have cached data for this user
    // Map common aliases to keys in tweets.json
    const aliasMap: { [key: string]: string } = {
        'karpathy': 'karpathy',
        'andrejkarpathy': 'karpathy',
        'elonmusk': 'elon',
        'elon': 'elon',
        'gregisenberg': 'greg',
        'greg': 'greg'
    };

    const cacheKey = aliasMap[handle];

    if (cacheKey && CACHED_TWEETS[cacheKey]) {
        console.log(`Serving cached data for ${handle}`);
        return NextResponse.json(CACHED_TWEETS[cacheKey]);
    }

    // If not in cache, fallback to RapidAPI
    const rapidApiKey = process.env.RAPIDAPI_KEY;
    const rapidApiHost = process.env.RAPIDAPI_HOST;

    if (!rapidApiKey || !rapidApiHost) {
        return NextResponse.json({ error: 'RapidAPI credentials not configured' }, { status: 500 });
    }

    try {
        const url = `https://${rapidApiHost}/timeline.php?screenname=${handle}`;

        // console.log(`Fetching from API for ${handle}...`);
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'x-rapidapi-key': rapidApiKey,
                'x-rapidapi-host': rapidApiHost
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('RapidAPI Error:', response.status, errorText);
            // Pass through the 429 error so client can handle it
            return NextResponse.json({ error: `API error: ${response.status} - ${errorText}` }, { status: response.status });
        }

        const data = await response.json();

        let timeline = [];
        if (data.timeline && Array.isArray(data.timeline)) {
            timeline = data.timeline;
        } else if (Array.isArray(data)) {
            timeline = data;
        }

        // Map to our interface
        const mappedTweets = timeline.map((tweet: any) => {
            return {
                id: tweet.tweet_id,
                author: {
                    name: tweet.author?.name || tweet.user_info?.name || handle,
                    handle: '@' + (tweet.author?.screen_name || tweet.user_info?.screen_name || handle),
                    avatar: tweet.author?.avatar || tweet.user_info?.profile_image_url || ''
                },
                text: tweet.text,
                timestamp: tweet.created_at,
                stats: {
                    replies: tweet.replies || 0,
                    retweets: tweet.retweets || 0,
                    likes: tweet.favorites || 0
                },
                isRead: false
            };
        });

        return NextResponse.json(mappedTweets);

    } catch (error) {
        console.error('Fetch error:', error);
        return NextResponse.json({ error: 'Failed to fetch tweets' }, { status: 500 });
    }
}
