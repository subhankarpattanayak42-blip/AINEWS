import tweets from './tweets.json';

export interface Tweet {
  id: string;
  author: {
    name: string;
    handle: string;
    avatar: string;
  };
  text: string;
  timestamp: string;
  stats: {
    replies: number;
    retweets: number;
    likes: number;
  };
  isRead: boolean;
  topic?: string;
  url?: string;
}

export const MOCK_DATA = tweets as { [key: string]: Tweet[] };
