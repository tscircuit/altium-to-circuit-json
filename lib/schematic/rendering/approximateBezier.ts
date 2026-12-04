import type { AltiumPoint } from "altiumts"

const CUBIC_SEGMENTS_PER_SPAN = 16

/** Sample Altium chained cubic Bezier control points into a smooth polyline. */
export function approximateBezier(controlPoints: AltiumPoint[]): AltiumPoint[] {
  if (controlPoints.length < 2) return [...controlPoints]
  if (controlPoints.length === 2) return [...controlPoints]
  if (controlPoints.length === 3) {
    const [start, control, end] = controlPoints as [
      AltiumPoint,
      AltiumPoint,
      AltiumPoint,
    ]
    const sampled: AltiumPoint[] = []
    for (let step = 0; step <= CUBIC_SEGMENTS_PER_SPAN; step++) {
      const progress = step / CUBIC_SEGMENTS_PER_SPAN
      const remaining = 1 - progress
      sampled.push({
        x:
          remaining * remaining * start.x +
          2 * remaining * progress * control.x +
          progress * progress * end.x,
        y:
          remaining * remaining * start.y +
          2 * remaining * progress * control.y +
          progress * progress * end.y,
      })
    }
    return sampled
  }

  const sampled: AltiumPoint[] = []
  let segmentStartIndex = 0
  while (segmentStartIndex + 3 < controlPoints.length) {
    const start = controlPoints[segmentStartIndex]
    const controlOne = controlPoints[segmentStartIndex + 1]
    const controlTwo = controlPoints[segmentStartIndex + 2]
    const end = controlPoints[segmentStartIndex + 3]
    if (!start || !controlOne || !controlTwo || !end) break
    const firstStep = sampled.length === 0 ? 0 : 1
    for (let step = firstStep; step <= CUBIC_SEGMENTS_PER_SPAN; step++) {
      const progress = step / CUBIC_SEGMENTS_PER_SPAN
      const remaining = 1 - progress
      sampled.push({
        x:
          remaining ** 3 * start.x +
          3 * remaining ** 2 * progress * controlOne.x +
          3 * remaining * progress ** 2 * controlTwo.x +
          progress ** 3 * end.x,
        y:
          remaining ** 3 * start.y +
          3 * remaining ** 2 * progress * controlOne.y +
          3 * remaining * progress ** 2 * controlTwo.y +
          progress ** 3 * end.y,
      })
    }
    segmentStartIndex += 3
  }
  for (
    let index = segmentStartIndex + 1;
    index < controlPoints.length;
    index++
  ) {
    const trailingPoint = controlPoints[index]
    if (trailingPoint) sampled.push(trailingPoint)
  }
  return sampled
}
