import { createActor } from '../../src/square/characters/actor'
import { everyday, type Design } from '../../src/square/characters/designs'
let collection: Design | undefined
export function dress(choice?: Design) {
  collection = choice
}
import * as T from 'three'
import { release } from '../../src/square/release'
import { flavorFor } from '../../src/square/flavors'
export const f = flavorFor('lotus')
const gl = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
gl.shadowMap.enabled = true
gl.shadowMap.type = T.PCFSoftShadowMap
export const stage = new T.Scene()
export function figure(
  name: string,
  x = 0,
  y = 0,
  z = 0,
  angle = 0,
  scale = 1,
  seated = false,
  swing = 0,
  holdingBowl=false,
) {
  const a = createActor(stage, collection ?? everyday, name, { seated })
  a.feet.position.set(x, y, z)
  a.feet.scale.setScalar(scale * 0.946)
  a.animate(angle, swing, 0)
 if(holdingBowl){
 // Move the inner hand up to the bowl's rim without changing the seated hips.
 const arm=angle>0?a.rightArm:a.leftArm
 arm.rotation.set(-1.34,0,angle>0?-.16:.16)
 }
  return a.feet
}
export function sheet(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}
type Pose = {
  x?: number
  y?: number
  z?: number
  tilt?: number
  turn?: number
  dusk?: boolean
  shadows?: boolean
  depth?: number
}
export function photo(
  width: number,
  height: number,
  span: number,
  {
    x = 0,
    y = 0,
    z = 0,
    tilt = 28,
    turn = 0,
    dusk = false,
    shadows = false,
    depth = (span * height) / width,
  }: Pose = {},
) {
  gl.setSize(width, height)
  const camera = new T.OrthographicCamera(
    -span / 2,
    span / 2,
    depth / 2,
    -depth / 2,
    0.01,
    span * 16,
  )
  const a = (tilt * Math.PI) / 180
  camera.position.set(
    x + Math.sin(turn) * span * 4 * Math.cos(a),
    y + Math.sin(a) * span * 4,
    z + Math.cos(turn) * span * 4 * Math.cos(a),
  )
  camera.lookAt(x, y, z)
  const sun = new T.DirectionalLight(dusk ? 0xffad68 : 0xffefd1, dusk ? 2.08 : 2.17)
  sun.target.position.set(x, y, z)
  sun.position.set(x - span * 0.64, y + span * 1.25, z + span * 0.55)
  sun.castShadow = shadows
  Object.assign(sun.shadow.camera, {
    left: -span * 0.78,
    right: span * 0.78,
    bottom: -span * 0.78,
    top: span * 0.78,
    near: 0.01,
    far: span * 4,
  })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = span * 0.00045
  sun.shadow.bias = -0.00015
  stage.add(
    sun,
    sun.target,
    new T.HemisphereLight(
      dusk ? 0xb6acef : 0xfffaed,
      dusk ? 0xff9971 : 0xffdbbf,
      dusk ? 1.55 : 1.88,
    ),
  )
  gl.render(stage, camera)
  const result = sheet(width, height)
  result.getContext('2d')!.drawImage(gl.domElement, 0, 0)
  release(stage)
  stage.background = null
  sun.shadow.dispose()
  return result
}
