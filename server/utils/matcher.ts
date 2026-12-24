export interface MatchQuery {
  title: string;
  englishTitle?: string;
  originalTitle?: string;
  altTitles?: string[];
  year?: number | null;
  type?: string; // TV, Movie, OVA, Special, ONA, series, movie
  season?: number | null;
}

export interface TmdbCandidate {
  id: number;
  media_type: 'movie' | 'tv';
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  release_date?: string;
  first_air_date?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  original_language?: string;
  genre_ids?: number[];
  popularity?: number;
}

export interface ScoredTmdbMatch extends TmdbCandidate {
  confidence: number; // 0..100
  reasons: string[];
  year: number | null;
  displayTitle: string;
}

function normalizeTitle(s: string): string {
  return s
    .toLowerCase()
    .replace(/\b(season|cour|part)\s*\d+\b/gi, '')
    .replace(/\b\d+(st|nd|rd|th)\s+season\b/gi, '')
    .replace(/\b(tv|ova|ona|special|movie|the animation|hindi dub|dubbed|subbed)\b/gi, '')
    .replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9faf]+/g, ' ')
    .trim();
}

function tokenSimilarity(a: string, b: string): number {
  const na = normalizeTitle(a);
  const nb = normalizeTitle(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) {
    const ratio = Math.min(na.length, nb.length) / Math.max(na.length, nb.length);
    return Math.max(0.72, ratio);
  }
  const ta = new Set(na.split(' ').filter(Boolean));
  const tb = new Set(nb.split(' ').filter(Boolean));
  let inter = 0;
  for (const t of ta) {
    if (tb.has(t)) inter++;
  }
  const union = new Set([...ta, ...tb]).size;
  return union === 0 ? 0 : inter / union;
}

export function scoreTmdbCandidates(
  query: MatchQuery,
  candidates: TmdbCandidate[]
): ScoredTmdbMatch[] {
  const queryTitles = [
    query.title,
    query.englishTitle,
    query.originalTitle,
    ...(query.altTitles || []),
  ].filter((t): t is string => Boolean(t && t.trim()));

  const isMovie = /movie|film/i.test(query.type || '');
  const isSeries = /tv|series|ova|ona|special/i.test(query.type || '');

  return candidates
    .map((c) => {
      const reasons: string[] = [];
      const candTitles = [c.title, c.name, c.original_title, c.original_name].filter(
        (t): t is string => Boolean(t && t.trim())
      );

      let bestTitleScore = 0;
      for (const qt of queryTitles) {
        for (const ct of candTitles) {
          const s = tokenSimilarity(qt, ct);
          if (s > bestTitleScore) bestTitleScore = s;
        }
      }

      let score = bestTitleScore * 65;
      if (bestTitleScore >= 0.98) reasons.push('Exact title match');
      else if (bestTitleScore >= 0.72) reasons.push('Strong title match');
      else if (bestTitleScore >= 0.4) reasons.push('Partial title match');

      const dateStr = c.release_date || c.first_air_date || '';
      const candYear = dateStr ? Number(dateStr.slice(0, 4)) : null;

      if (query.year && candYear) {
        const diff = Math.abs(query.year - candYear);
        if (diff === 0) {
          score += 20;
          reasons.push(`Exact year (${candYear})`);
        } else if (diff === 1) {
          score += 12;
          reasons.push(`Close year (${candYear})`);
        } else if (diff <= 3 && query.season && query.season > 1) {
          // Later anime seasons often live under the first season's TMDB TV entry
          score += 8;
          reasons.push(`Series year range (${candYear})`);
        } else {
          score -= Math.min(18, diff * 2);
        }
      }

      if (isMovie && c.media_type === 'movie') {
        score += 15;
        reasons.push('Media type: Movie');
      } else if (isSeries && c.media_type === 'tv') {
        score += 15;
        reasons.push('Media type: TV Series');
      } else if ((isMovie && c.media_type === 'tv') || (isSeries && c.media_type === 'movie')) {
        score -= 10;
      }

      // Bonus for Japanese origin on anime queries & having images
      if (c.original_language === 'ja') {
        score += 4;
        reasons.push('Original language: JA');
      }
      if (c.poster_path && c.backdrop_path) score += 3;

      const confidence = Math.max(0, Math.min(100, Math.round(score)));
      return {
        ...c,
        confidence,
        reasons,
        year: candYear && Number.isFinite(candYear) ? candYear : null,
        displayTitle: c.title || c.name || c.original_title || c.original_name || 'Untitled',
      };
    })
    .sort((a, b) => b.confidence - a.confidence);
}
