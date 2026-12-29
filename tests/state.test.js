import test from 'node:test'
import assert from 'node:assert/strict'
import { initialState, validateState, counts } from '../public/js/state.js'
import { stages } from '../public/data/roadmap.js'
import { tasks, briefs } from '../public/data/practice.js'
test('user roadmap and practicum are preserved', () => {
  assert.equal(stages.length, 12)
  assert.equal(tasks.length, 80)
  assert.equal(new Set(tasks.map((t) => t.id)).size, 80)
  assert.equal(counts(initialState()).topics, 30)
  assert.equal(counts(initialState()).tasks, 1)
  assert.equal(counts(initialState()).stages, 1)
  assert.equal(stages[1].topics[12], 'enum и record')
  assert.equal(tasks[9].title, 'Определение состояния оборудования')
  assert.deepEqual(Object.keys(briefs), ['1', '2', '10'])
})
test('export/import roundtrip keeps progress, notes, checks and sessions', () => {
  const state = initialState()
  state.topics['stage-2:12'] = true
  state.tasks[2] = 'review'
  state.notes['task-2'] = '<script>alert(1)</script>\nМои выводы'
  state.rules[0] = true
  state.sessions.push({ date: '2026-12-29', minutes: 60 })
  assert.deepEqual(validateState(JSON.parse(JSON.stringify(state))), state)
  assert.equal(counts(state).topics, 31)
})
test('malformed imports rejected without modifying current state', () => {
  const state = initialState(),
    before = JSON.stringify(state)
  for (const value of [
    null,
    {},
    { ...state, version: 2 },
    { ...state, topics: {} },
    { ...state, tasks: { ...state.tasks, 2: 'invalid' } },
    { ...state, notes: { a: 42 } },
    { ...state, sessions: [{ date: 'today', minutes: 60 }] },
    { ...state, sessions: [{ date: '2026-12-29', minutes: -1 }] },
  ])
    assert.throws(() => validateState(value))
  assert.equal(JSON.stringify(state), before)
})
test('unrecognized topic/task fields do not distort counters after import', () => {
  const state = initialState()
  state.topics['extra'] = true
  state.tasks[999] = 'done'
  assert.equal(counts(validateState(state)).topics, 30)
  assert.equal(counts(validateState(state)).tasks, 1)
})

import { createStore, weekOf, nextLesson, exercises } from '../public/js/state.js'
test('week crosses year boundary and totals multiple sessions per day', () => {
  const week = weekOf(
    [
      { date: '2026-12-27', minutes: 30 },
      { date: '2026-12-28', minutes: 40 },
      { date: '2026-12-28', minutes: 5 },
      { date: '2027-01-03', minutes: 25 },
    ],
    new Date(2027, 0, 3),
  )
  assert.deepEqual(
    week.map((d) => d.minutes),
    [45, 0, 0, 0, 0, 0, 25],
  )
  assert.throws(() =>
    validateState({ ...initialState(), sessions: [{ date: '2026-02-30', minutes: 10 }] }),
  )
})
test('concurrent saves and broken JSON preserve the original until explicit replacement', () => {
  let raw = null
  const storage = () => ({ getItem: () => raw, setItem: (_, data) => (raw = data) })
  const a = createStore(storage),
    b = createStore(storage)
  a.update((s) => (s.topics['stage-2:12'] = true))
  b.update((s) => (s.tasks[2] = 'review'))
  assert.ok(b.error)
  assert.equal(nextLesson(createStore(storage).value).title, 'Композиция и агрегация')
  raw = '{'
  const bad = createStore(storage)
  bad.update((s) => (s.tasks[2] = 'doing'))
  assert.equal(raw, '{')
  bad.replace(b.value)
  assert.equal(createStore(storage).value.tasks[2], 'review')
})
test('prioritize ongoing work over new exercises', () => {
  const s = initialState()
  s.tasks[5] = 'review'
  s.tasks[11] = 'doing'
  assert.deepEqual(
    exercises(s)
      .slice(0, 3)
      .map((t) => t.id),
    [11, 5, 2],
  )
})

import { stagePrompt } from '../public/data/guide.js'

test('lesson prompts follow progress and support manual topic selection', () => {
  const { topics } = initialState()
  const stage = stages[1]
  assert.match(stagePrompt(stage, topics), /Тема текущего занятия: enum и record/)
  topics['stage-2:12'] = true
  assert.match(stagePrompt(stage, topics), /Тема текущего занятия: Композиция и агрегация/)
  assert.match(stagePrompt(stage, topics, 'Инкапсуляция'), /Тема текущего занятия: Инкапсуляция/)
  assert.match(stagePrompt(stages[0], topics), /Контрольная практика по всему этапу/)
  for (const s of stages) assert.doesNotMatch(stagePrompt(s, topics), /undefined|ВСТАВИТЬ ТЕМУ/)
})

import { descriptions, sourceLink } from '../public/data/descriptions.js'

test('each topic has a description and its optional sources resolve', () => {
  const keys = stages.flatMap((stage) => stage.topics.map((_, i) => stage.id + ':' + i))
  assert.deepEqual(Object.keys(descriptions).sort(), keys.sort())
  for (const key of keys) {
    const { text, sources = [] } = descriptions[key]
    assert.ok(text.trim(), key)
    for (const slug of sources) {
      const { title, href } = sourceLink(slug)
      assert.ok(title.trim())
      assert.ok(new URL(href).pathname.endsWith('.md'))
    }
  }
})
