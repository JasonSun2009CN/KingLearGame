import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles/base.css'
import './styles/sky.css'
import './styles/activity.css'
import './styles/court.css'
import './styles/boss.css'
import './styles/book.css'
import './styles/print.css'

createRoot(document.getElementById('root')!).render(<App />)
