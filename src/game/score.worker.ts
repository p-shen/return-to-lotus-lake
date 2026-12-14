import { makeTrack, type Track } from './score'

// Only synthesized samples cross the boundary. The game and Web Audio context
// stay on the main thread, including volume, pause and the decision to play.
self.onmessage = ({ data: name }: MessageEvent<Track>) => {
  const samples = makeTrack(name)
  self.postMessage({ name, samples }, { transfer: [samples.buffer] })
}
