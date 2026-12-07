/** Turn a YouTube or Vimeo link into an embed URL (privacy-friendly). */
export function parseVideo(url: string) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') return yt(u.pathname.slice(1));
    if (host.endsWith('youtube.com')) {
      if (u.searchParams.get('v')) return yt(u.searchParams.get('v')!);
      const m = u.pathname.match(/\/(embed|shorts|live)\/([\w-]+)/);
      if (m) return yt(m[2]);
    }
    if (host.endsWith('vimeo.com')) {
      const m = u.pathname.match(/(\d{6,})(?:\/([\da-f]+))?/);
      if (m) return {
        provider: 'vimeo' as const,
        id: m[1],
        embed: `https://player.vimeo.com/video/${m[1]}?autoplay=1&dnt=1${m[2] ? `&h=${m[2]}` : ''}`,
        thumb: '',
      };
    }
  } catch {}
  return null;
}

function yt(id: string) {
  return {
    provider: 'youtube' as const,
    id,
    embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
    thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}
