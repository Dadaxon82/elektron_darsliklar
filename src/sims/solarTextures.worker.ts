// Generates planet textures off the main thread and sends back raw pixels.
import { textures } from './solarTextures'

self.onmessage = (e: MessageEvent<string>) => {
  const c = textures[e.data]()
  const d = (c.getContext('2d') as OffscreenCanvasRenderingContext2D).getImageData(0, 0, c.width, c.height)
  ;(self as unknown as Worker).postMessage({ id: e.data, w: c.width, h: c.height, px: d.data }, [d.data.buffer])
}
