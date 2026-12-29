import { stages } from '../data/roadmap.js'
import { tasks } from '../data/practice.js'
export const storageKey = 'java-path:v1'
export function initialState() {
  return {
    version: 1,
    topics: Object.fromEntries(
      stages.flatMap((s) => s.topics.map((_, i) => [`${s.id}:${i}`, i < s.completed])),
    ),
    tasks: Object.fromEntries(tasks.map((t) => [t.id, t.id === 1 ? 'done' : 'todo'])),
    notes: {},
    rules: {},
    sessions: [],
  }
}
export function validateState(value) {
  if (!value || value.version !== 1) throw new Error('Неизвестный формат прогресса')
  const base = initialState()
  for (const key of ['topics', 'tasks', 'notes', 'rules']) {
    if (!value[key] || typeof value[key] !== 'object' || Array.isArray(value[key]))
      throw new Error('Повреждены данные прогресса')
  }
  for (const key of Object.keys(base.topics))
    if (typeof value.topics[key] !== 'boolean') throw new Error('Некорректные отметки тем')
  for (const key of Object.keys(base.tasks))
    if (!['todo', 'doing', 'review', 'done'].includes(value.tasks[key]))
      throw new Error('Некорректный статус задачи')
  if (
    Object.values(value.notes).some((n) => typeof n !== 'string') ||
    Object.values(value.rules).some((n) => typeof n !== 'boolean')
  )
    throw new Error('Некорректные заметки или правила')
  if (
    !Array.isArray(value.sessions) ||
    value.sessions.some(
      (s) =>
        !s ||
        typeof s.date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(s.date) ||
        dateKey(new Date(s.date + 'T12:00:00')) !== s.date ||
        !Number.isInteger(s.minutes) ||
        s.minutes <= 0 ||
        s.minutes > 1440,
    )
  )
    throw new Error('Некорректный журнал занятий')
  return {
    version: 1,
    topics: Object.fromEntries(Object.keys(base.topics).map((k) => [k, value.topics[k]])),
    tasks: Object.fromEntries(Object.keys(base.tasks).map((k) => [k, value.tasks[k]])),
    notes: { ...value.notes },
    rules: { ...value.rules },
    sessions: value.sessions.map((s) => ({ date: s.date, minutes: s.minutes })),
  }
}
export function counts(state) {
  return {
    topics: Object.values(state.topics).filter(Boolean).length,
    total: stages.reduce((n, s) => n + s.topics.length, 0),
    tasks: Object.values(state.tasks).filter((s) => s === 'done').length,
    stages: stages.filter((s) => s.topics.every((_, i) => state.topics[`${s.id}:${i}`])).length,
  }
}

export function dateKey(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-')
}

export function weekOf(sessions, today = new Date()) {
  const monday = today.getDate() - ((today.getDay() + 6) % 7)
  return Array.from({ length: 7 }, (_, i) => {
    const date = dateKey(new Date(today.getFullYear(), today.getMonth(), monday + i))
    return { date, minutes: sessions.reduce((sum, s) => sum + (s.date === date ? s.minutes : 0), 0) }
  })
}

export function nextLesson(state) {
  for (const stage of stages) {
    const index = stage.topics.findIndex((_, i) => !state.topics[stage.id + ':' + i])
    if (index >= 0) return { stage, index, title: stage.topics[index] }
  }
}

export function exercises(state) {
  const rank = { doing: 0, review: 1, todo: 2 }
  return tasks
    .filter((t) => state.tasks[t.id] !== 'done')
    .sort((a, b) => rank[state.tasks[a.id]] - rank[state.tasks[b.id]])
}

export function createStore(getStorage) {
  let value = initialState()
  let error = ''
  let original
  try {
    original = getStorage().getItem(storageKey)
    if (original !== null) value = validateState(JSON.parse(original))
  } catch {
    error = 'Не удалось прочитать прогресс. Исходное сохранение защищено от перезаписи.'
  }

  function write(next) {
    const json = JSON.stringify(next)
    getStorage().setItem(storageKey, json)
    original = json
    error = ''
  }

  return {
    get value() {
      return value
    },
    get error() {
      return error
    },
    get original() {
      return original
    },
    update(change) {
      const next = structuredClone(value)
      change(next)
      value = next
      if (error) return
      try {
        if (getStorage().getItem(storageKey) !== original) {
          error = 'Прогресс изменён в другой вкладке. Скачайте копию и обновите страницу.'
          return
        }
        write(value)
      } catch {
        error = 'Изменения остались в памяти. Скачайте копию до закрытия страницы.'
      }
    },
    replace(input) {
      const next = validateState(input)
      write(next)
      value = next
    },
  }
}
