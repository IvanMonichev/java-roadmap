import { useState } from 'react'
import { Select, Input, Modal, Empty, Progress, Button } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { tasks, groups, briefs } from '../../data/practice.js'
import { counts } from '../state.js'
import { Copy, pad, pct } from './shared.jsx'

const options = [
  { value: 'todo', label: 'Не начато' },
  { value: 'doing', label: 'В работе' },
  { value: 'review', label: 'На ревью' },
  { value: 'done', label: 'Выполнено' },
]
export function Practice({ state, update }) {
  const [group, setGroup] = useState('all')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [task, open] = useState(null)
  const q = query.trim().toLowerCase()
  const c = counts(state)
  const filtered = tasks.filter(
    (t) =>
      (group === 'all' || t.group === group) &&
      (status === 'all' || state.tasks[t.id] === status) &&
      (/^№?\s*\d+$/.test(q)
        ? Number(q.replace('№', '')) === t.id
        : (t.title + ' ' + t.description).toLowerCase().includes(q)),
  )
  function statusPicker(t) {
    return (
      <Select
        aria-label={'Статус задачи ' + t.id}
        value={state.tasks[t.id]}
        options={options}
        onChange={(value) => update((s) => (s.tasks[t.id] = value))}
      />
    )
  }
  return (
    <>
      <div className="heading">
        <h1>Практикум</h1>
        <span>Решено {c.tasks} из 80 задач</span>
      </div>
      <section className="practice">
        <Progress strokeColor="#14a173" showInfo={false} percent={pct(c.tasks, 80)} />
        <div className="tools">
          <Select
            className="stage-select"
            aria-label="Этап практикума"
            value={group}
            onChange={setGroup}
            virtual={false}
            classNames={{ popup: { root: 'practice-options' } }}
            options={[
              { value: 'all', label: 'Все этапы практикума' },
              ...groups.map(([name], i) => ({ value: name, label: i + 1 + '. ' + name })),
            ]}
          />
          <Input
            prefix={<SearchOutlined />}
            placeholder="Название или номер задачи"
            aria-label="Поиск задач"
            value={query}
            allowClear
            onChange={(e) => setQuery(e.target.value)}
          />
          <Select
            aria-label="Фильтр статусов"
            value={status}
            onChange={setStatus}
            options={[{ value: 'all', label: 'Все статусы' }, ...options]}
          />
        </div>
        <div className="panel tasklist">
          {filtered.map((t) => (
            <div className="row entry" key={t.id}>
              <button className="task" onClick={() => open(t)}>
                <strong>
                  №{pad(t.id)} · {t.title}
                </strong>
                <span>{t.description}</span>
              </button>
              {statusPicker(t)}
            </div>
          ))}
          {!filtered.length && (
            <Empty description="Задач не найдено">
              <Button
                onClick={() => {
                  setQuery('')
                  setStatus('all')
                  setGroup('all')
                }}
              >
                Сбросить фильтры
              </Button>
            </Empty>
          )}
        </div>
      </section>
      {task && (
        <Modal
          title={'№' + task.id + ' · ' + task.title}
          open
          onCancel={() => open(null)}
          width={700}
          footer={null}
        >
          <Brief task={task} />
          <div className="row entry">Статус {statusPicker(task)}</div>
        </Modal>
      )}
    </>
  )
}
function Brief({ task }) {
  const b = briefs[task.id]
  if (!b)
    return (
      <>
        <p>{task.description}</p>
        <p>Скопируй запрос в чат, чтобы получить подробное условие без решения.</p>
        <Copy
          text={
            'Ты мой преподаватель Java 25. Подготовь ТЗ для задачи №' +
            task.id +
            ' «' +
            task.title +
            '». ' +
            task.group +
            '. ' +
            task.description +
            '. Укажи контекст, требования, входные данные, тестовые примеры, ожидаемые результаты и пограничные случаи. Не показывай решение. Дождись моего кода и проведи ревью.'
          }
        />
      </>
    )
  return (
    <>
      <p>
        {b.level} · {b.tags}
      </p>
      <p>{b.context}</p>
      <h3>Требования</h3>
      <ul>
        {b.requirements.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <pre>{b.code}</pre>
      <h3>Тестовые данные</h3>
      {task.id === 10 && <p>warning = 4.5, critical = 7.1</p>}
      <table>
        <thead>
          <tr>
            <th>Ввод</th>
            <th>Результат</th>
          </tr>
        </thead>
        <tbody>
          {b.tests.map(([a, v]) => (
            <tr key={a}>
              <td>{a}</td>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Дополнительное задание</h3>
      <p>{b.extra}</p>
    </>
  )
}
