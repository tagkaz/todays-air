
import { NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function POST(request: Request) {
    try {
        const { titles } = await request.json();

        if (!titles || !Array.isArray(titles)) {
            return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
        }

        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
            // Mock response if no key (for safe dev experience if user hasn't set it yet)
            return NextResponse.json({ summary: "API Key not configured. Please set OPENAI_API_KEY." });
        }

        const openai = new OpenAI({ apiKey });

        const prompt = `
    Based on the following list of top trending titles from Hatena Bookmark, identify the **Top 3 distinct trending stories**.
    For each story, provide:
    1. The exact title (from the list).
    2. A descriptive summary (approx 120-140 characters) that explains the context.

    Also, group the remaining trends into 3-4 semantic topic blocks with a short heading and 5-8 keywords each.

    Return JSON format:
    {
      "topStories": [
        { "title": "Exact Title 1", "summary": "Short summary 1..." },
        { "title": "Exact Title 2", "summary": "Short summary 2..." },
        { "title": "Exact Title 3", "summary": "Short summary 3..." }
      ],
      "topics": [
        { "heading": "Topic A", "keywords": ["kw1", "kw2", ...] },
        ...
      ]
    }

    Titles:
    ${titles.slice(0, 30).join('\n')}
    `;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "You are a helpful assistant. Output valid JSON only." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" },
            max_tokens: 500,
        });

        const content = completion.choices[0].message.content;
        if (!content) throw new Error("No content generated");

        const data = JSON.parse(content);
        return NextResponse.json(data);

    } catch (error) {
        console.error('Summary API Error:', error);
        return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 });
    }
}
