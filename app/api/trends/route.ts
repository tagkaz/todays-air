
import { NextResponse } from 'next/server';
import { fetchTrends } from '@/lib/rss';
import { extractKeywords } from '@/lib/tokenizer';
import { TrendsData, Keyword } from '@/lib/types';

export async function GET() {
    try {
        const items = await fetchTrends();

        // If no items today (e.g. early morning), maybe fetch yesterday?
        // Staying strict to requirements "Today only" for now.

        // Calculate Stats
        const total = items.length;
        const itCount = items.filter(i => i.isIT).length;
        const itRatio = total > 0 ? itCount / total : 0;

        // Keyword Extraction
        const text = items.map(i => i.title).join('\n');
        const roughKeywords = await extractKeywords(text);

        // Count frequencies
        const freqMap = new Map<string, number>();
        roughKeywords.forEach(w => {
            freqMap.set(w, (freqMap.get(w) || 0) + 1);
        });

        // Convert to mapped keywords with score
        // We can boost score if the keyword appears in high-bookmark items
        // For MVP, simple frequency + simple weighting

        const keywords: Keyword[] = Array.from(freqMap.entries()).map(([word, kCount]) => {
            // Basic Score = Count * 10
            // We could iterate items again to see if 'word' is in a High-Count item

            let boost = 0;
            items.forEach(item => {
                if (item.title.includes(word)) {
                    // if item has high bookmark count (simulated or real), boost
                    // For now, RSS might not have count. Use position as proxy?
                    // No, let's keep it simple: Frequency is dominant.
                    boost += 1;
                }
            });

            return {
                word,
                count: kCount,
                score: kCount * 10 + (boost * 0.5) // Crude scoring
            };
        });

        // Filter and Sort
        const sortedKeywords = keywords
            .sort((a, b) => b.score - a.score)
            .slice(0, 50); // Top 50

        const data: TrendsData = {
            stats: {
                total,
                itRatio,
                date: new Date().toISOString()
            },
            keywords: sortedKeywords,
            items: items.sort((a, b) => (b.count || 0) - (a.count || 0)).slice(0, 10) // Top 10 items
        };

        return NextResponse.json(data);
    } catch (error) {
        console.error('Trends API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch trends' }, { status: 500 });
    }
}
