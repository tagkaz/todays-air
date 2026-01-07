
export interface TrendItem {
  title: string;
  link: string;
  count: number; // bookmark count (if available) or score
  isIT: boolean;
  date: string;
}

export interface Keyword {
  word: string;
  score: number;
  count: number;
}

export interface Topic {
  heading: string;
  keywords: string[];
}

export interface Story {
  title: string;
  summary: string;
}

export interface SummaryResponse {
  summary: string;
  topics: Topic[];
  topStories?: Story[];
}

export interface TrendsData {
  stats: {
    total: number;
    itRatio: number;
    date: string;
  };
  keywords: Keyword[]; // Raw keywords (fallback or initial)
  items: TrendItem[]; // Top items for reference
}
