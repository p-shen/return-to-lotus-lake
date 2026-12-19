import type * as T from 'three'
import type { Address } from '../sim/streets'
import type { Flavor } from './flavors'
import type { World } from '../sim/model'

// Positions and dimensions in simulation units, relative to the district's
// western edge. Y runs south on the map. Elevation is measured from the ground.
// Box, pole and orb are centre-based and batched when construction finishes.
export type Part = (
  color: number,
  x: number,
  y: number,
  elevation: number,
  width: number,
  height: number,
  depth: number,
  site?: Address,
  yaw?: number,
) => void
export type Kit = {
  f: Flavor
  box: Part
  pole: Part
  orb: Part
  tree: (x: number, y: number, height: number, pink?: boolean, site?: Address) => void
  house: (
    site: Address,
    x: number,
    y: number,
    width: number,
    depth: number,
    height: number,
    sign: string,
    yaw?: number,
  ) => void
  floor: (canvas: HTMLCanvasElement, width: number, depth: number) => void
  backdrop:boolean
  group: T.Group
}
export type Decorate = (kit: Kit, w: World) => void
