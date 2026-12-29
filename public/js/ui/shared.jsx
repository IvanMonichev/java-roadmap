import { useState, useRef } from 'react'
import { App, Input, Button, Modal, InputNumber, Space, Popconfirm, Tooltip } from 'antd'
import { CopyOutlined, DeleteOutlined } from '@ant-design/icons'
import { dateKey, validateState, counts } from '../state.js'

export const pad = (n) => String(n).padStart(2, '0')
export const pct = (a, b) => Math.round((a * 100) / b)
export function Icon({ id }) {
  return (
    <svg aria-hidden="true" className="icon">
      <use href={'assets/images/icons.svg#' + id} />
    </svg>
  )
}
export function download(name, text, type = 'text/markdown') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
export function Copy({ text, label = 'Скопировать шаблон', iconOnly = false }) {
  const { message, modal } = App.useApp()
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      message.success({ key: 'copy', content: 'Шаблон скопирован', duration: 1.5 })
    } catch {
      modal.info({
        title: 'Выдели текст и скопируй его вручную',
        width: 640,
        content: <Input.TextArea rows={12} readOnly value={text} onFocus={(e) => e.target.select()} />,
      })
    }
  }
  if (iconOnly)
    return (
      <Tooltip title="Скопировать шаблон">
        <Button type="text" aria-label={label} icon={<CopyOutlined />} onClick={copy} />
      </Tooltip>
    )
  return (
    <Button type="primary" icon={<CopyOutlined />} onClick={copy}>
      {label}
    </Button>
  )
}
export function Backup({ store, close, refresh }) {
  const file = useRef()
  const { message, modal } = App.useApp()
  const backup = () =>
    download('JavaPath-' + dateKey() + '.json', JSON.stringify(store.value, null, 2), 'application/json')
  async function restore(event) {
    const selected = event.target.files[0]
    if (!selected) return
    event.target.value = ''
    try {
      const next = validateState(JSON.parse(await selected.text()))
      const c = counts(next)
      modal.confirm({
        title: 'Заменить текущий прогресс?',
        content:
          'В файле пройдено тем — ' +
          c.topics +
          ', решено задач — ' +
          c.tasks +
          '. Журнал занятий также будет заменён.',
        okText: 'Заменить',
        onOk() {
          try {
            store.replace(next)
            refresh()
            close()
            message.success('Прогресс восстановлен')
          } catch {
            message.error('Не удалось записать данные в браузер')
          }
        },
      })
    } catch {
      message.error('Не удалось прочитать файл прогресса JavaPath')
    }
  }
  return (
    <Modal open onCancel={close} footer={null} title="Прогресс и резервные копии">
      <p>Прогресс хранится в этом браузере. Скачай копию для переноса на другое устройство.</p>
      <Space wrap>
        <Button type="primary" onClick={backup}>
          Экспорт JSON
        </Button>
        <Button onClick={() => file.current.click()}>Импорт JSON</Button>
        {store.error && store.original != null && (
          <Button onClick={() => download('original.json', store.original, 'application/json')}>
            Исходные данные
          </Button>
        )}
      </Space>
      <input hidden ref={file} type="file" accept=".json" onChange={restore} />
    </Modal>
  )
}
export function Session({ day, state, update, close }) {
  const [date, setDate] = useState(day)
  const [minutes, setMinutes] = useState(60)
  const valid = date && date <= dateKey() && Number.isInteger(minutes) && minutes > 0 && minutes <= 1440
  return (
    <Modal title="Записать занятие" open onCancel={close} footer={null}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (valid) {
            update((s) => s.sessions.push({ date, minutes }))
            close()
          }
        }}
      >
        <label>
          Дата
          <Input
            required
            type="date"
            max={dateKey()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label>
          Продолжительность, мин
          <InputNumber value={minutes} onChange={setMinutes} min={1} max={1440} />
        </label>
        <Button disabled={!valid} type="primary" htmlType="submit">
          Сохранить занятие
        </Button>
      </form>
      {!!state.sessions.length && <h3>Журнал занятий</h3>}
      {state.sessions
        .map(({ date, minutes }, i) => (
          <div key={i} className="row entry">
            {date} · {minutes} мин
            <Popconfirm
              title="Удалить занятие?"
              onConfirm={() => update((s) => s.sessions.splice(i, 1))}
            >
              <Button aria-label="Удалить занятие" type="text" icon={<DeleteOutlined />} />
            </Popconfirm>
          </div>
        ))
        .reverse()}
    </Modal>
  )
}
