import { afterEach, expect, test, vi } from 'vitest'
import { createSoundController } from './sound-controller'
import { createSoundEngine } from './sound-engine'

vi.mock('./sound-engine', () => ({ createSoundEngine: vi.fn() }))

afterEach(() => {
  vi.clearAllMocks()
  vi.restoreAllMocks()
})

function fakeAudio(state: AudioContextState = 'running') {
  const resume = vi.fn().mockResolvedValue(undefined)
  const context = { state, resume } as unknown as AudioContext
  const createContext = vi.fn(() => context)
  const play = vi.fn()
  vi.mocked(createSoundEngine).mockReturnValue({ play })
  return { createContext, play, resume }
}

test('defaults to disabled and does not create audio or schedule cues', () => {
  const { createContext, play } = fakeAudio()
  const controller = createSoundController({ createContext })

  expect(controller.enabled).toBe(false)
  controller.play('start')
  expect(createContext).not.toHaveBeenCalled()
  expect(play).not.toHaveBeenCalled()
})

test('enabling creates one context, plays blip, and persists opt-in', () => {
  const { createContext, play } = fakeAudio()
  const storage = { getItem: () => null, setItem: vi.fn() }
  const controller = createSoundController({ createContext, storage })

  controller.toggle()
  expect(controller.enabled).toBe(true)
  expect(storage.setItem).toHaveBeenCalledWith('arcade-sound', 'on')
  expect(createContext).toHaveBeenCalledTimes(1)
  expect(play).toHaveBeenCalledExactlyOnceWith('blip')

  controller.play('start')
  expect(createContext).toHaveBeenCalledTimes(1)
  expect(play).toHaveBeenLastCalledWith('start')
})

test('restored opt-in creates audio lazily on the first play', () => {
  const { createContext, play } = fakeAudio()
  const storage = { getItem: () => 'on', setItem: vi.fn() }
  const controller = createSoundController({ createContext, storage })

  expect(controller.enabled).toBe(true)
  expect(createContext).not.toHaveBeenCalled()
  expect(play).not.toHaveBeenCalled()

  controller.play('start')
  expect(createContext).toHaveBeenCalledTimes(1)
  expect(play).toHaveBeenCalledExactlyOnceWith('start')
})

test('turning sound off persists opt-out and stops new cues from being scheduled', () => {
  const { createContext, play } = fakeAudio()
  const storage = { getItem: () => null, setItem: vi.fn() }
  const controller = createSoundController({ createContext, storage })
  controller.toggle()
  play.mockClear()

  controller.toggle()
  controller.play('start')
  expect(controller.enabled).toBe(false)
  expect(storage.setItem).toHaveBeenLastCalledWith('arcade-sound', 'off')
  expect(createContext).toHaveBeenCalledTimes(1)
  expect(play).not.toHaveBeenCalled()
})

test('stays silent when the context factory returns null', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const controller = createSoundController({ createContext: () => null })

  expect(() => controller.toggle()).not.toThrow()
  expect(() => controller.play('start')).not.toThrow()
  expect(createSoundEngine).not.toHaveBeenCalled()
  expect(warn).not.toHaveBeenCalled()
})

test('warns once and schedules no audio when the context factory throws', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const failure = new Error('AudioContext creation failed')
  const controller = createSoundController({
    createContext: () => { throw failure },
  })

  expect(() => controller.toggle()).not.toThrow()
  expect(warn).toHaveBeenCalledExactlyOnceWith('Could not create arcade AudioContext', failure)
  expect(createSoundEngine).not.toHaveBeenCalled()
})

test('reports a rejected resume for a suspended context', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const failure = new Error('Resume failed')
  const { createContext, resume } = fakeAudio('suspended')
  resume.mockRejectedValueOnce(failure)
  const controller = createSoundController({ createContext })

  controller.toggle()
  expect(resume).toHaveBeenCalledTimes(1)
  await Promise.resolve()
  expect(warn).toHaveBeenCalledWith('Could not resume arcade audio', failure)
})

test('reports scheduling failures and can play a later cue', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const failure = new Error('Scheduling failed')
  const { createContext, play } = fakeAudio()
  play.mockImplementationOnce(() => { throw failure })
  const controller = createSoundController({ createContext })

  expect(() => controller.toggle()).not.toThrow()
  expect(warn).toHaveBeenCalledWith('Could not play arcade sound cue "blip"', failure)
  controller.play('start')
  expect(play).toHaveBeenLastCalledWith('start')
  expect(warn).toHaveBeenCalledTimes(1)
})
