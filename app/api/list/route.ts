import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
    const listId = '2023104580524118355';
    const rapidApiKey = process.env.RAPIDAPI_KEY;
    const rapidApiHost = process.env.RAPIDAPI_HOST;

    if (!rapidApiKey || !rapidApiHost) {
        return NextResponse.json({ error: 'RapidAPI credentials not configured' }, { status: 500 });
    }

    try {
        const url = `https://${rapidApiHost}/listtimeline.php?list_id=${listId}`;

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
                    name: tweet.author?.name || tweet.user_info?.name || 'Unknown',
                    handle: '@' + (tweet.author?.screen_name || tweet.user_info?.screen_name || 'unknown'),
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
        return NextResponse.json({ error: 'Failed to fetch list tweets' }, { status: 500 });
    }
}
