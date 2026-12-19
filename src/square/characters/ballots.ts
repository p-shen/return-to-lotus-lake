import { designs, type DesignId } from './designs'

// Each judge saw the same front and 49° town renders for every candidate.
export const ballots: Record<string, DesignId[]> = {
  Art: [
    'counter',
    'linen',
    'street',
    'denim',
    'roast',
    'rain',
    'winter',
    'campus',
    'island',
    'track',
  ],
  Play: [
    'counter',
    'denim',
    'street',
    'roast',
    'winter',
    'campus',
    'linen',
    'rain',
    'track',
    'island',
  ],
  Story: [
    'linen',
    'counter',
    'denim',
    'street',
    'roast',
    'winter',
    'rain',
    'campus',
    'island',
    'track',
  ],
}
export const ranked = designs
  .map((d) => {
    const ranks = Object.values(ballots).map((b) => b.indexOf(d.id) + 1)
    return { ...d, ranks, score: ranks.reduce((n, r) => n + 11 - r, 0) }
  })
  .sort((a, b) => b.score - a.score || a.ranks[1] - b.ranks[1])
