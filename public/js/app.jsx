import { createRoot } from 'react-dom/client'
import { useState, useEffect } from 'react'
import { ConfigProvider, App, Button, Alert } from 'antd'
import ru from 'antd/locale/ru_RU'
import { SettingOutlined } from '@ant-design/icons'
import { stages } from '../data/roadmap.js'
import { createStore } from './state.js'
import { Roadmap, Stage } from './ui/Roadmap.jsx'
import { Practice } from './ui/Practice.jsx'
import { Guide, Resources } from './ui/Reading.jsx'
import { Backup, Icon } from './ui/shared.jsx'

const store = createStore(() => localStorage)
const routes = {
  roadmap: ['Роадмап', 'route', Roadmap],
  practice: ['Практикум', 'square-terminal', Practice],
  guide: ['Как учиться', 'book-open', Guide],
  resources: ['Ресурсы', 'library', Resources],
}
const route = () => location.hash.slice(1)
function Site() {
  const [path, setPath] = useState(route)
  const [state, setState] = useState(store.value)
  const [settings, setSettings] = useState(false)
  const stage = stages.find((s) => s.id === path)
  const current = Object.hasOwn(routes, path) ? path : 'roadmap'
  const [title, , View] = routes[current]
  useEffect(() => {
    const navigate = () => {
      setPath(route())
      setSettings(false)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    document.title = (stage?.title || title) + ' · JavaPath'
  }, [stage, title])
  function update(change) {
    store.update(change)
    setState(store.value)
  }
  return (
    <>
      <header>
        <div className="wrap">
          <a className="brand" href="#roadmap">
            <i>
              <Icon id="code-xml" />
            </i>
            JavaPath
          </a>
          <nav>
            {Object.entries(routes).map(([id, [name, icon]]) => (
              <a key={id} href={'#' + id} aria-current={current === id ? 'page' : undefined}>
                <Icon id={icon} />
                {name}
              </a>
            ))}
          </nav>
          <Button
            icon={<SettingOutlined />}
            size="large"
            aria-label="Настройки"
            onClick={() => setSettings(true)}
          />
        </div>
      </header>
      <main className="wrap">
        {store.error && <Alert type="warning" title={store.error} />}
        {stage ? (
          <Stage key={stage.id} stage={stage} state={state} update={update} />
        ) : (
          <View state={state} update={update} />
        )}
      </main>
      {settings && (
        <Backup store={store} close={() => setSettings(false)} refresh={() => setState(store.value)} />
      )}
    </>
  )
}
createRoot(document.getElementById('app')).render(
  <ConfigProvider
    locale={ru}
    theme={{
      token: {
        colorPrimary: '#087957',
        colorText: '#172923',
        colorTextSecondary: '#62736b',
        colorBorder: '#dce5df',
        colorBorderSecondary: '#dfe7e2',
        fontFamily: 'Manrope, Arial, sans-serif',
        borderRadius: 10,
        borderRadiusLG: 18,
        controlHeight: 38,
        fontWeightStrong: 750,
      },
    }}
  >
    <App>
      <Site />
    </App>
  </ConfigProvider>,
)
