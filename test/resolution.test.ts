import { expect, test } from 'vitest'
import { readResolution, renderSize, resolutions } from '../src/square/resolution'

test('resolution links accept only presets, with the old device scale as Auto', () => {
  for (const height of resolutions) expect(readResolution(String(height))).toBe(height)
  for (const value of [null, 'unknown', '0.5', '100000']) expect(readResolution(value)).toBe(0)
  expect(renderSize(960, 540, 0, 2, 8192)).toEqual({ width: 1440, height: 810 })
  expect(renderSize(960, 540, 0, 1, 8192)).toEqual({ width: 960, height: 540 })
})
test('fixed resolutions ignore display density and preserve framing up to the hardware limit', () => {
  for (const height of resolutions.slice(1)) {
    expect(renderSize(1280, 720, height, 2, 8192)).toEqual({ width: (height * 16) / 9, height })
  }
  expect(renderSize(900, 1200, 1080, 1, 8192)).toEqual({ width: 810, height: 1080 })
  expect(renderSize(800, 600, 2160, 1, 2048)).toEqual({ width: 2048, height: 1536 })
  expect(renderSize(3840, 1080, 2160, 1, 8192).width).toBeLessThan(5500)
})
