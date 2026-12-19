import type { Food, World } from '../sim/model'

export type SceneProps = {
  w: World
  beat: number
  page: number
  detail: number
  ending: number
  dish?: Food
  choose: (page: number, detail?: number, ending?: number) => void
}
