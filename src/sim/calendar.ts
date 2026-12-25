import type { World } from './model'

export const seasons = ['summer', 'autumn', 'winter', 'spring'] as const
export type Season = (typeof seasons)[number]
export const townArt = (season: Season) => 'lotus-town' + (season === 'summer' ? '' : '-' + season)
export const seasonNames = {
  summer: 'Summer',
  autumn: 'Autumn',
  winter: 'Winter',
  spring: 'Spring',
} as const
export const gatherings = {
  summer: 'Lanterns on the water',
  autumn: 'Autumn on the bridge',
  winter: 'Bowls by the fire',
  spring: 'First cup outdoors',
}
export const seasonDays = 8
const wetDay = (day: number) => day === 3 || day === 6
export function calendar(w: World) {
  const elapsed = w.town ? w.day - w.town.since : 0
  const day = (elapsed % seasonDays) + 1
  const year = Math.floor(elapsed / (seasonDays * 4)) + 1
  const season = seasons[Math.floor(elapsed / seasonDays) % 4]
  const wet = !!w.town && wetDay(day)
  const rain = wet && season !== 'winter'
  const snow = wet && season === 'winter'
  return {
    day,
    year,
    season,
    rain,
    snow,
    wetTomorrow: !!w.town && wetDay(day + 1),
    festival: !!w.town && day >= 7,
  }
}
export function dateLabel(w: World) {
  if (!w.town) return 'Late summer · Day ' + w.day
  const { season, day, year, rain, snow } = calendar(w)
  return (
    seasonNames[season] + ' ' + day + ' · Year ' + year + (rain ? ' · Rain' : snow ? ' · Snow' : '')
  )
}
