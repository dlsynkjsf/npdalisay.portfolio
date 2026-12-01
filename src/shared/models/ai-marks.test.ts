import { expect, test } from 'vitest'
import { AI_MARK_PATHS, AI_TILE_COLORS, type AiMarkId } from './ai-marks'
import { PAL } from './pixel'

const marks: AiMarkId[] = ['claude', 'openai', 'copilot', 'gemini']

test('four marks with path data', () => {
  expect(Object.keys(AI_MARK_PATHS).sort()).toEqual([...marks].sort())
  for (const mark of marks) {
    expect(AI_MARK_PATHS[mark].length).toBeGreaterThan(0)
    for (const path of AI_MARK_PATHS[mark]) expect(path).toMatch(/^[Mm]/)
  }
})

test('tile colors use palette keys', () => {
  for (const mark of marks) {
    const { bg, fg } = AI_TILE_COLORS[mark]
    expect(PAL).toHaveProperty(bg)
    expect(PAL).toHaveProperty(fg)
  }
})
