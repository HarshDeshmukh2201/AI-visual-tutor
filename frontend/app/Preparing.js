import {useEffect,useState} from 'react'
import {Atom,Lightbulb,Orbit} from 'lucide-react'
import {visual} from './visual'

export default function Preparing({mode,title}){
  const [slow,setSlow]=useState(false)
  useEffect(()=>{
    const timer=setTimeout(()=>setSlow(true),15000)
    return ()=>clearTimeout(timer)
  },[])
  const photo=visual(null,title)
  return <section className="studio waiting" aria-label="Lesson player" aria-busy="true">
    <div className="preparing" style={photo?{backgroundImage:'linear-gradient(#101128ae,#16132bed),url(/'+photo+'.webp)'}:undefined}>
      <div className="orrery" aria-hidden="true">
        <img src="/ai-tutor.svg" alt="" width="64" height="64"/>
        <div>{[Atom,Lightbulb,Orbit].map((Icon,i)=><span key={i}><Icon size={20}/></span>)}</div>
      </div>
      <h2>{mode==='plan'?'Mapping your course':mode==='followup'?'Working through your question':'Building your lesson'}</h2>
      <small role="status">{slow?'Still working on this. Thanks for waiting.':'Preparing your '+(mode==='plan'?'study plan':'visual explanation')+'…'}</small>
    </div>
    <div className="beam"/>
  </section>
}
