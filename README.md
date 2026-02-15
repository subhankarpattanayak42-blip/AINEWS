# AI News Dashboard 🌊

A clean, distraction-free dashboard for tracking the latest AI news from Twitter and Reddit without the noise.

![AI News Dashboard](https://github.com/subhankarpattanayak42-blip/AINEWS/assets/placeholder.png)

## Features 🚀

- **Curated Feeds**: Automatically fetches high-quality updates from the `smol.ai` RSS feed.
- **Smart Categorization**: Groups news by topic (e.g., "Gemini 3", "Sora", "DeepSeek") using custom regex parsing.
- **Dual Swimlanes**: Separates "Key Twitter Updates" from "Reddit Discussions" for clarity.
- **Clickable Cards**: Direct links to the original source discussions.
- **Sticky Headers**: Keeps context visible as you scroll through long feeds.
- **Responsive Design**: Built with Tailwind CSS for mobile and desktop.

## Tech Stack 🛠️

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Data Source**: RSS Parsing (No external API keys required)

## Getting Started

1.  Clone the repository:
    ```bash
    git clone https://github.com/subhankarpattanayak42-blip/AINEWS.git
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the development server:
    ```bash
    npm run dev
    ```
4.  Open [http://localhost:3000](http://localhost:3000) (or port 3001 if 3000 is busy).

## Credits

- **Design**: Subhankar Pattanayak, TechSambad
- **Data Source**: [smol.ai](https://news.smol.ai/)
