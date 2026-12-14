import {useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {inspect,panel,start,useHud} from './view'
import '../style.css'

const two=(n:number)=>String(n).padStart(2,'0')
function App(){
  useEffect(start,[])
  const hud=useHud()
  return <div className="w-full max-w-6xl">
    <header className="flex justify-between items-center pb-4">
      <h1>Return to Lotus Lake</h1>
      <div className="flex items-center gap-4">
        <span>Late summer · Day 1</span>
        <time className="tabular-nums">{two(Math.floor(hud.minute/60))}:{two(hud.minute%60)}</time>
        <button onClick={()=>panel(hud.panel?'':'Paused')}>{hud.panel?'Resume':'Pause'}</button>
      </div>
    </header>
    <section className="relative aspect-video rounded-xl overflow-hidden shadow-lg">
      <div id="world" className="absolute inset-0"/>
      {!hud.ready && <p className="absolute inset-0 grid place-items-center bg-amber-50">Opening the courtyard…</p>}
      {hud.panel ? <article role="dialog" className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-amber-50 rounded-xl p-5 shadow-lg w-2/3">
        <h2>{hud.panel==='Inspect'?hud.place?.name:'Paused'}</h2>
        {hud.panel==='Inspect' && <p className="mb-3">{hud.place?.text}</p>}
        <button onClick={()=>panel('')}>Back to courtyard</button>
      </article>:hud.place && <button className="absolute bottom-5 left-1/2 -translate-x-1/2" onClick={inspect}>E · {hud.place.name}</button>}
    </section>
    <footer className="flex justify-between pt-4"><span>Grandma’s courtyard</span><span>WASD or arrows to walk　 E to inspect　 Esc to pause</span></footer>
  </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
