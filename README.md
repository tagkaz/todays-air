# Today's Air

Hatena Bookmark Trends visualizer with "Dense & Impact" UI.

## Setup & Startup

1. **Environment Variables**
   Ensure you have a `.env.local` file in the project root with your OpenAI API key:
   ```bash
   OPENAI_API_KEY=your_key_here
   ```

2. **Start Development Server**
   Open your terminal in the project directory and run:
   ```bash
   npm run dev
   ```

3. **Open Application**
   Visit [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- **Top Stories**: 3 curated top stories from Hatena trends.
- **Top 10 Sources**: Single-line compact list of top articles.
- **Trend Matrix**: Semantic topic grouping with headers.
- **Auto-Update**: Updates content via "Update" button using OpenAI gpt-4o-mini.
