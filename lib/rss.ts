import Parser from 'rss-parser';
import { TrendItem } from './types';

const parser = new Parser({
    customFields: {
        item: ['hatena:bookmarkcouunt', 'dc:date'],
    }
});

const IT_RSS = 'https://b.hatena.ne.jp/entrylist/it.rss';
const GENERAL_RSS = 'https://b.hatena.ne.jp/entrylist.rss';

export async function fetchTrends(): Promise<TrendItem[]> {
    // Just fetch General RSS as requested for "latest 50" covering all topics
    const feed = await parser.parseURL(GENERAL_RSS);

    const items: TrendItem[] = [];
    const seenLinks = new Set<string>();

    feed.items.forEach((item: any) => {
        if (seenLinks.has(item.link)) return;
        seenLinks.add(item.link);

        const itemDate = new Date(item.isoDate || item.pubDate || item['dc:date']);

        // Extract bookmark count
        let count = 0;
        if (item['hatena:bookmarkcount']) {
            count = parseInt(item['hatena:bookmarkcount'], 10);
        }

        items.push({
            title: item.title || '',
            link: item.link || '',
            count: count,
            isIT: false, // General feed, distinction less important now
            date: itemDate.toISOString()
        });
    });

    // Return latest 50 items
    return items.slice(0, 50);
}
