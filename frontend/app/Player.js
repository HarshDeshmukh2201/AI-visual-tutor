import Transcript,{sentences} from './Transcript'
import {useVoice} from './Voice'
import {visual} from './visual'
import Scene from './Scene'
import {useState,useRef,useEffect} from 'react'
import {Play,Pause,SkipBack,SkipForward,Maximize,Minimize,Volume2,VolumeX,Captions,Bookmark,Sun,Moon,RotateCcw} from 'lucide-react'
import './player.css'

function Narration({slide,playing,prefs,lang,advance,cc,onLine}){
  const lines=sentences(slide.text)
  const [line,setLine]=useState(0)
  useEffect(()=>onLine(line),[line,onLine])
  const next=useRef(advance)
  useEffect(()=>{next.current=advance})
  const state=useVoice({text:slide.text,playing,prefs,lang,onEnd:advance,onTime:fraction=>{
    let end=0
    const i=lines.findIndex(sentence=>(end+=sentence.length+1)>fraction*slide.text.length)
    setLine(i<0?lines.length-1:i)
  }})
  useEffect(()=>{
    if(!playing||prefs.Voice!=='Off')return
    const timer=setTimeout(()=>line+1===lines.length?next.current():setLine(line+1),
      Math.max(2200,lines[line].split(/\s+/).length*470/+prefs.Speed))
    return ()=>clearTimeout(timer)
  },[line,playing,prefs.Speed,prefs.Voice,slide.text])
  return <div className="caption">{cc&&<span>{lines[line]}</span>}{state&&<small className="mt-2">{state}</small>}</div>
}

export default function Player({lesson,index,playing,setPlaying,prefs,change,move,toggleCard}){
  const [line,onLine]=useState(0)
  const root=useRef(null)
  const [cc,setCC]=useState(true)
  const [full,setFull]=useState(false)
  const [repeat,replay]=useState(0)
  const {slides,lang}=lesson
  const slide=slides[index]
  const photo=visual(slide,lesson.topic)
  const light=prefs.Board==='Whiteboard', sound=prefs.Voice==='On'
  useEffect(()=>{
    const sync=()=>setFull(document.fullscreenElement===root.current)
    const escape=e=>{if(e.key==='Escape')setFull(false)}
    document.addEventListener('fullscreenchange',sync)
    document.addEventListener('keydown',escape)
    return ()=>{
      document.removeEventListener('fullscreenchange',sync)
      document.removeEventListener('keydown',escape)
    }
  },[])
  async function expand(){
    if(document.fullscreenElement)return document.exitFullscreen()
    if(full)return setFull(false)
    try{await root.current.requestFullscreen()}catch{setFull(true)}
  }
  function button(title,Icon,action,pressed,disabled=false){
    return <button aria-label={title} title={title} onClick={action} aria-pressed={pressed} disabled={disabled}><Icon size={19}/></button>
  }
  return <div className="lessonGrid"><section ref={root} className={'studio '+(full?'expanded ':'')+(light?'paper':'')} aria-label="Lesson player">
    <div className={'screen'+(photo&&!light?' photographic':'')} style={photo&&!light?{backgroundImage:'linear-gradient(#10162a56,#10152587 55%,#071123e6),url(/'+photo+'.webp)'}:undefined}>
      <div className="studioTop">
        <span><i/>{playing?'Playing':'Paused'} · {lang}</span>
        <span>Slide {index+1} / {slides.length}</span>
      </div>
      <div className="chalk" key={index+'-'+repeat}>
        <h2>{slide.title}<svg viewBox="0 0 320 14" preserveAspectRatio="none"><path d="M4 11Q102 0 316 6L88 10" pathLength="1"/></svg></h2>
        <Scene slide={slide} playing={playing}/>
        <Narration onLine={onLine} {...{slide,playing,prefs,lang,cc}} advance={()=>move(index+1)}/>
      </div>
      <div className="ledge"><b/><b/><i/></div>
    </div>
    <div className="timeline">{slides.map((s,i)=><button key={i} title={s.title} aria-label={'Slide '+(i+1)+' '+s.title} aria-current={i===index?'step':undefined} className={i<=index?'seen':''} onClick={()=>move(i)}/>)}</div>
    <div className="transport">
      <div>
        {button('Previous slide',SkipBack,()=>move(index-1),undefined,index===0)}
        <button className="playToggle" aria-label={playing?'Pause':'Play'} onClick={()=>setPlaying(!playing)}>{playing?<Pause/>:<Play/>}</button>
        {button(index===slides.length-1?'Start quiz':'Next slide',SkipForward,()=>move(index+1))}
        {button('Replay slide',RotateCcw,()=>{replay(n=>n+1);setPlaying(true)})}
      </div>
      <div>
        {button(sound?'Mute':'Unmute',sound?Volume2:VolumeX,()=>change('Voice',sound?'Off':'On'))}
        <select aria-label="Playback speed" value={prefs.Speed} onChange={e=>change('Speed',e.target.value)}>
          {['0.75','1','1.25','1.5'].map(v=><option key={v} value={v}>{v}×</option>)}
        </select>
        {button('Captions',Captions,()=>setCC(!cc),cc)}
        {button(light?'Chalkboard':'Whiteboard',light?Moon:Sun,()=>change('Board',light?'Chalkboard':'Whiteboard'))}
        {button(full?'Exit fullscreen':'Fullscreen',full?Minimize:Maximize,expand)}
      </div>
    </div>
    <div className="studyTools">


      <button aria-pressed={!!slide.pinned} onClick={toggleCard}><Bookmark size={18}/>{slide.pinned?'Saved for revision':'Save for revision'}</button>
    </div>
  </section>
  <Transcript {...{slides,index,line}} jump={i=>{move(i);replay(n=>n+1);setPlaying(true)}}/>
  </div>
}
