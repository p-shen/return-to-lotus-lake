import Phaser from 'phaser'
import {create} from 'zustand'
import {courtyard} from './art'
import {createClock} from './runtime'
import {nearby,newGame,step} from './sim/world'

const clock=createClock()
const held=new Set<string>()
let world=newGame()
export const useHud=create(()=>({
  minute:360,place:nearby(world),panel:'',ready:false
}))
export function panel(next:string){
  held.clear()
  clock.pause('panel',!!next)
  useHud.setState({panel:next})
}
export function inspect(){
  if(!useHud.getState().panel && nearby(world)) panel('Inspect')
}
function focus(){
  held.clear()
  clock.pause('hidden',document.hidden)
  clock.pause('blur',!document.hasFocus())
}
function key(e:KeyboardEvent){
  const k=e.key.toLowerCase()
  if(e.type==='keyup'){held.delete(k);return}
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
  if(k==='escape')panel(useHud.getState().panel?'':'Paused')
  else if(k==='e')useHud.getState().panel==='Inspect'?panel(''):inspect()
  else if(!useHud.getState().panel)held.add(k)
}
const down=(a:string,b:string)=>Number(held.has(a)||held.has(b))

class Lake extends Phaser.Scene{
  private hero!:Phaser.GameObjects.Container
  preload(){
    this.load.svg('lake','data:image/svg+xml;base64,'+btoa(courtyard()))
  }
  create(){
    this.add.image(480,270,'lake').setDisplaySize(960,540)
    const oval=(x:number,y:number,w:number,h:number,c:number)=>this.add.ellipse(x,y,w,h,c)
    this.hero=this.add.container(world.x,world.y,[
      oval(0,0,33,10,0x695533).setAlpha(.45),
      oval(-6,-4,10,10,0x352f2c),oval(6,-4,10,10,0x352f2c),
      oval(0,-16,26,26,0x285865),this.add.rectangle(0,-15,16,17,0xffe7ae),
      oval(0,-34,32,32,0x34282a),oval(0,-31,26,23,0xf6bd88),
      oval(-5,-32,3,4,0x34282a),oval(5,-32,3,4,0x34282a),
      oval(-6,-43,22,12,0x34282a),oval(7,-43,13,11,0x34282a)
    ])
    focus()
    useHud.setState({ready:this.textures.exists('lake')})
  }
  update(){
    const n=clock.frame(performance.now())
    if(!n)return
    const dx=down('d','arrowright')-down('a','arrowleft')
    const dy=down('s','arrowdown')-down('w','arrowup')
    for(let i=0;i<n;i++)world=step(world,dx,dy)
    this.hero.setPosition(world.x,world.y)
    const minute=360+Math.floor(world.tick/30),place=nearby(world)
    const hud=useHud.getState()
    if(minute!==hud.minute||place!==hud.place)useHud.setState({minute,place})
  }
}
export function start(){
  const game=new Phaser.Game({
    type:Phaser.WEBGL,parent:'world',width:960,height:540,scene:Lake,
    audio:{noAudio:true},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH}
  })
  window.addEventListener('keydown',key)
  window.addEventListener('keyup',key)
  window.addEventListener('blur',focus)
  window.addEventListener('focus',focus)
  document.addEventListener('visibilitychange',focus)
  return ()=>{
    game.destroy(true)
    window.removeEventListener('keydown',key)
    window.removeEventListener('keyup',key)
    window.removeEventListener('blur',focus)
    window.removeEventListener('focus',focus)
    document.removeEventListener('visibilitychange',focus)
  }
}
