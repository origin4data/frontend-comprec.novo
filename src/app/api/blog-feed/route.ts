import { NextResponse } from 'next/server';

export const revalidate = 3600; // cache por 1 hora

export async function GET() {
  const rssUrl =
    'https://news.google.com/rss/search?q=precatorios+pagamento&hl=pt-BR&gl=BR&ceid=BR:pt-419';

  try {
    const res = await fetch(rssUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; comprec-bot/1.0)' },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json({ items: [] }, { status: 502 });
    }

    const xml = await res.text();

    // Parse manual do RSS (sem dependência externa)
    const items: {
      title: string;
      description: string;
      author: string;
      pubDate: string;
      link: string;
      thumbnail: string | null;
    }[] = [];

    const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);

    for (const match of itemMatches) {
      const block = match[1];

      const get = (tag: string) => {
        const m = block.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
        return m ? m[1].trim() : '';
      };

      const link = block.match(/<link\s*\/>?\s*([^\s<]+)/)?.[1]?.trim() ??
        block.match(/<link>([\s\S]*?)<\/link>/i)?.[1]?.trim() ?? '';

      const encUrl = block.match(/enclosure[^>]+url="([^"]+)"/i)?.[1] ?? null;
      const encType = block.match(/enclosure[^>]+type="([^"]+)"/i)?.[1] ?? '';
      const thumbnail = (encUrl && encType.startsWith('image')) ? encUrl : null;

      items.push({
        title: get('title'),
        description: get('description'),
        author: get('author') || get('dc:creator'),
        pubDate: get('pubDate'),
        link,
        thumbnail,
      });

      if (items.length === 6) break;
    }

    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ items: [] }, { status: 502 });
  }
}
