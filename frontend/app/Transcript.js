import {useEffect,useRef} from 'react'
import {TextQuote,Play} from 'lucide-react'

export function sentences(text){
  return text.trim().split(/(?<=[.!?।])\s+/)
}

export default function Transcript({slides,index,line,jump}){
  const pane=useRef(null)
  useEffect(()=>{
    const box=pane.current
    const active=box.querySelector('[aria-current]')
    if(!active)return
    const y=active.getBoundingClientRect().top-box.getBoundingClientRect().top
    if(y<30||y+active.offsetHeight>box.clientHeight-16){
      box.scrollTop+=y-64
    }
  },[index,line])
  return <aside className="transcript" aria-label="Lesson transcript">
    <div className="transcriptTitle"><TextQuote size={21}/>Transcript<small>{index+1} / {slides.length}</small></div>
    <div ref={pane} className="scriptBody" tabIndex={0}>
      {slides.map((slide,i)=><section key={i} className={i===index?'currentSlide':''}>
        <button onClick={()=>jump(i)} title="Play from this slide">
          <span>{String(i+1).padStart(2,'0')}</span>{slide.title}<Play size={14}/>
        </button>
        <p>{sentences(slide.text).map((sentence,n)=>
          <span key={n} aria-current={index===i&&n===line?'true':undefined}>{sentence} </span>
        )}</p>
      </section>)}
    </div>
  </aside>
}
