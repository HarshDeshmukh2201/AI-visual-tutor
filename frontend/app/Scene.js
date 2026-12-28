import {Monitor,Globe2,Server,Database,Search,Cloud,Send,Sun,Leaf,Droplets,Zap,Atom,Brain,Calculator,ChartLine,BookOpen,Lightbulb,Target,Code,CheckCircle,Coins,Clock,Factory,Heart,Users,FlaskConical} from 'lucide-react'
import './scene.css'

const icons={Monitor,Globe2,Server,Database,Search,Cloud,Send,Sun,Leaf,Droplets,Zap,Atom,Brain,Calculator,ChartLine,BookOpen,Lightbulb,Target,Code,CheckCircle,Coins,Clock,Factory,Heart,Users,FlaskConical}
const dns=[['Globe2','Server','Monitor'],['Monitor','Search','Server'],['Database','Server','Monitor']]

function SearchDemo({stage}){
  return <div className="numbers" aria-label="Searching for 8">
    {[2,4,6,8,10].map((n,i)=><span key={n} className={stage>0&&i<3?'discard':i===(stage===2?3:2)?'probe':''}>
      {n}{i===(stage===2?3:2)&&(stage===2?<CheckCircle/>:<Search/>)}
    </span>)}
  </div>
}

function Sky({stage}){
  const sunset=stage===2
  return <svg className="sky" viewBox="0 0 600 170" aria-label="Light crossing the atmosphere">
    <defs>
      <linearGradient id="air" x2="0" y2="1"><stop stopColor={sunset?'#483568':'#123577'}/><stop offset="1" stopColor={sunset?'#ff9452':'#7fdfff'}/></linearGradient>
      <radialGradient id="halo"><stop stopColor="#fffcc4"/><stop offset="1" stopColor="#ffcf63" stopOpacity="0"/></radialGradient>
    </defs>
    <rect width="600" height="170" rx="20" fill="url(#air)"/>
    <g transform={'translate(76 '+(sunset?120:44)+')'}><circle r="67" fill="url(#halo)"/><circle r="23" fill="#fff4a6"/></g>
    {Array.from({length:32},(_,i)=><circle key={i} cx={140+i*73%440} cy={10+i*33%112} r="2" fill="#fff8"/>)}
    {['#ff7764','#ffcc56','#a0ffa6','#58dfff','#bbb0ff'].map((color,i)=>
      <polyline key={color} points={stage===0?'100,44 250,70 510,'+(24+i*27):sunset?'100,120 230,122 '+(i>2?'330,10':'520,128'):'100,44 270,80 '+(i>2?(i===3?'330,8':'160,148'):'510,126')} stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" style={{animationDelay:i*-.24+'s'}}/>)}
    <polygon points="0,155 120,142 265,158 400,138 530,150 600,126 600,170 0,170" fill="#182442"/>
    <g stroke="#fff" strokeWidth="4" strokeLinecap="round"><circle cx="520" cy="124" r="5" fill="#fff"/><line x1="520" y1="132" x2="520" y2="147"/></g>
  </svg>
}

export default function Scene({slide,playing}){
  const {demo,stage,nodes}=slide
  const names=demo==='dns'?dns[stage]:slide.icons
  return <div className="scene" data-paused={!playing}>
    {demo==='sky'?<Sky stage={stage}/>:demo==='search'?<SearchDemo stage={stage}/>:null}
    <div className="story" style={{'--count':nodes.length}}>
      {nodes.map((node,i)=>{
        const Icon=icons[names?.[i]]||[Lightbulb,Brain,Target][i%3]
        return <div key={i} className="beat" style={{'--delay':i*1.35+'s'}}>
          {demo!=='sky'&&demo!=='search'&&<div className="tile"><Icon strokeWidth={1.65}/></div>}
          <span>{node}</span>
        </div>
      })}
    </div>
  </div>
}
