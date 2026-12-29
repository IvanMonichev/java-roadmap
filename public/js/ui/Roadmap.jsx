import { useState } from 'react'
import { Card, Progress, Button, Checkbox, Input, Select, Tag, Empty, Modal, Tooltip } from 'antd'
import {
  ArrowRightOutlined,
  ArrowLeftOutlined,
  PlusOutlined,
  SearchOutlined,
  CoffeeOutlined,
  ApartmentOutlined,
  DatabaseOutlined,
  CodeOutlined,
  ClusterOutlined,
  ExperimentOutlined,
  TableOutlined,
  ApiOutlined,
  SafetyOutlined,
  CloudServerOutlined,
  ProjectOutlined,
  TrophyOutlined,
  EyeOutlined,
  DownOutlined,
} from '@ant-design/icons'
import { counts, nextLesson, dateKey, weekOf } from '../state.js'
import { stages } from '../../data/roadmap.js'
import { descriptions, sourceLink } from '../../data/descriptions.js'
import { stagePrompt } from '../../data/guide.js'
import { Copy, Icon, pad, pct, Session, download } from './shared.jsx'

const symbols = [
  CoffeeOutlined,
  ApartmentOutlined,
  DatabaseOutlined,
  CodeOutlined,
  ClusterOutlined,
  ExperimentOutlined,
  TableOutlined,
  ApiOutlined,
  SafetyOutlined,
  CloudServerOutlined,
  ProjectOutlined,
  TrophyOutlined,
]
const completed = (s, state) => s.topics.filter((_, i) => state.topics[s.id + ':' + i]).length
function Week({ state, update }) {
  const [day, setDay] = useState()
  const days = weekOf(state.sessions),
    minutes = days.reduce((n, d) => n + d.minutes, 0)
  const max = Math.max(60, ...days.map((d) => d.minutes))
  return (
    <section className="week panel">
      <div className="row">
        <h3>Активность за неделю</h3>
        <Button
          aria-label="Записать занятие"
          color="primary"
          variant="filled"
          icon={<PlusOutlined />}
          onClick={() => setDay(dateKey())}
        />
      </div>
      <div className="hours">
        {Math.floor(minutes / 60)} ч {minutes % 60} мин <small>из 5 ч</small>
      </div>
      <div className="days">
        {days.map(({ date, minutes }, i) => (
          <Tooltip key={date} title={date + ' · ' + minutes + ' мин'}>
            <button
              disabled={date > dateKey()}
              className={date === dateKey() ? 'today' : ''}
              onClick={() => setDay(date)}
            >
              <i style={{ '--h': pct(minutes, max) + '%' }} />
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][i]}
            </button>
          </Tooltip>
        ))}
      </div>
      {day && <Session day={day} state={state} update={update} close={() => setDay(null)} />}
    </section>
  )
}
export function Roadmap({ state, update }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const next = nextLesson(state),
    c = counts(state)
  const cards = stages
    .map((s, i) => {
      const done = completed(s, state),
        total = s.topics.length,
        Symbol = symbols[i]
      const status = done === total ? 'done' : done || next?.stage === s ? 'current' : 'todo'
      if (filter !== 'all' && filter !== status) return null
      const found = [s.title, ...s.topics].find((t) =>
        t.toLowerCase().includes(query.trim().toLowerCase()),
      )
      if (!found) return null
      return (
        <a className={'tile ' + status} key={s.id} href={'#' + s.id}>
          <Card hoverable>
            <div className="row">
              <span className={'symbol color' + (i % 6)}>
                <Symbol />
              </span>
              <small>Этап {pad(i + 1)}</small>
              {status === 'todo' ? (
                <ArrowRightOutlined />
              ) : (
                <Tag bordered={false} color={status === 'done' ? 'green' : 'blue'}>
                  {status === 'done' ? 'Пройден' : 'В процессе'}
                </Tag>
              )}
            </div>
            <h3>{s.title}</h3>
            {found !== s.title && <p>{found}</p>}
            <div className="row tally">
              <span>
                {done} из {total} тем
              </span>
              <strong>{pct(done, total)}%</strong>
            </div>
            <Progress percent={pct(done, total)} showInfo={false} strokeColor="#14a173" size="small" />
          </Card>
        </a>
      )
    })
    .filter(Boolean)
  return (
    <>
      <div className="heading">
        <h1>Java Backend</h1>
        <span>
          <Icon id="clock-3" />
          5–6 ч в неделю
        </span>
        <span>
          <Icon id="calendar-days" />
          9–12 месяцев
        </span>
      </div>
      <div className="overview">
        <section className="hero">
          <small>{next ? 'Продолжить обучение' : 'Все этапы пройдены'}</small>
          <h2>{next?.title || 'Время для практики'}</h2>
          <div>
            {next
              ? 'Этап ' +
                pad(stages.indexOf(next.stage) + 1) +
                ' · ' +
                (next.stage === stages[1] ? 'ООП' : next.stage.title) +
                ' · Тема ' +
                (next.index + 1) +
                ' из ' +
                next.stage.topics.length
              : 'Решено задач — ' + c.tasks + ' из 80'}
          </div>
          <Button href={next ? '#' + next.stage.id : '#practice'} size="large">
            {next ? 'Открыть этап' : 'К задачам'}
            <ArrowRightOutlined />
          </Button>
        </section>
        <Week state={state} update={update} />
      </div>
      <div className="summary panel">
        <Progress strokeColor="#14a173" type="circle" size={60} percent={pct(c.topics, c.total)} />
        <div>
          <strong>Изучено тем</strong>
          <span>
            {c.topics} из {c.total}
          </span>
        </div>
        <div>
          <strong>Пройдено этапов</strong>
          <span>{c.stages} из 12</span>
        </div>
        <div>
          <strong>Решено задач</strong>
          <span>{c.tasks} из 80</span>
        </div>
        <Button href="#practice">
          Практикум <ArrowRightOutlined />
        </Button>
      </div>
      <div className="tools">
        <h2>Этапы обучения</h2>
        <Input
          prefix={<SearchOutlined />}
          placeholder="Поиск тем"
          aria-label="Поиск тем"
          allowClear
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select
          aria-label="Статус этапа"
          value={filter}
          onChange={setFilter}
          options={['Все этапы', 'В процессе', 'Пройденные', 'Впереди'].map((label, i) => ({
            label,
            value: ['all', 'current', 'done', 'todo'][i],
          }))}
        />
      </div>
      <div className="cards">{cards}</div>
      {!cards.length && <Empty description="Этапы не найдены" />}
    </>
  )
}

export function Stage({ stage, state, update }) {
  const n = stages.indexOf(stage),
    done = completed(stage, state)
  const [expanded, setExpanded] = useState(null)
  const [preview, setPreview] = useState(null)
  const [query, setQuery] = useState('')
  const prompt = preview ? stagePrompt(stage, state.topics, preview) : ''
  const visible = stage.topics
    .map((title, i) => ({ title, key: stage.id + ':' + i }))
    .filter((t) => t.title.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <>
      <a className="back" href="#roadmap">
        <ArrowLeftOutlined /> Все этапы
      </a>
      <div className="label">Этап {pad(n + 1)} из 12</div>
      <h1>{stage.title}</h1>
      <p>{stage.description}</p>
      <section className="panel detail">
        <div className="row">
          <h2>Темы этапа</h2>
          <strong>
            {done} из {stage.topics.length}
          </strong>
        </div>
        <Progress strokeColor="#14a173" percent={pct(done, stage.topics.length)} showInfo={false} />
        <Input
          aria-label="Поиск в этапе"
          allowClear
          prefix={<SearchOutlined />}
          placeholder="Поиск в этапе"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {visible.map(({ title, key }) => {
          const open = expanded === key
          const { text, sources } = descriptions[key]
          const panel = 'description-' + key
          return (
            <div className="entry topic" key={key}>
              <div className="topic-row">
                <Checkbox
                  aria-label={'Изучено — ' + title}
                  checked={state.topics[key]}
                  onChange={(e) => update((s) => (s.topics[key] = e.target.checked))}
                />
                <button
                  className="topic-toggle"
                  aria-expanded={open}
                  aria-controls={panel}
                  onClick={() => setExpanded(open ? null : key)}
                >
                  <DownOutlined rotate={open ? 0 : -90} />
                  <span>{title}</span>
                </button>
                <div className="topic-actions">
                  <Copy
                    text={stagePrompt(stage, state.topics, title)}
                    iconOnly
                    label={'Скопировать шаблон — ' + title}
                  />
                  <Tooltip title="Посмотреть шаблон">
                    <Button
                      type="text"
                      aria-label={'Посмотреть шаблон — ' + title}
                      icon={<EyeOutlined />}
                      onClick={() => setPreview(title)}
                    />
                  </Tooltip>
                </div>
              </div>
              <div id={panel} className="topic-description" hidden={!open}>
                <p>{text}</p>
                {sources && (
                  <div className="topic-sources">
                    По материалам roadmap.sh
                    {sources.map((slug) => {
                      const { title, href } = sourceLink(slug)
                      return (
                        <a key={slug} href={href} target="_blank" rel="noreferrer">
                          {title} ↗
                        </a>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )
        })}
        {!visible.length && <Empty description="Нет таких тем" />}
      </section>
      <Modal
        title={preview}
        open={preview !== null}
        onCancel={() => setPreview(null)}
        width={720}
        footer={[
          <Button key="download" onClick={() => download(stage.id + '.md', prompt)}>
            Скачать Markdown
          </Button>,
          <Copy key="copy" text={prompt} label="Скопировать" />,
        ]}
      >
        <pre className="prompt-preview">{prompt}</pre>
      </Modal>

      <div className="row pager">
        {n > 0 ? <a href={'#' + stages[n - 1].id}>← Этап {pad(n)}</a> : <span />}
        <a href={n < 11 ? '#' + stages[n + 1].id : '#practice'}>
          {n < 11 ? 'Этап ' + pad(n + 2) : 'Практикум'} →
        </a>
      </div>
    </>
  )
}
