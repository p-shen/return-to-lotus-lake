import { createRoot } from 'react-dom/client'
import '../style.css'

const root = createRoot(document.getElementById('root')!)
const view = new URLSearchParams(location.search).get('view')
if (view === 'characters') {
  void import('./square/characters/CastRoom').then(({ CastRoom }) => root.render(<CastRoom />))
} else if (view === '3d') {
  void import('./square/Square').then(({ Square }) => root.render(<Square />))
} else {
  void import('./ui/App').then(({ App }) => root.render(<App />))
}
