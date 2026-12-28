import {useEffect,useRef,useState} from 'react'
import {Mic,Volume2} from 'lucide-react'
import {useVoice} from './Voice'

export default function Interview({lesson,prefs,listen,listening,finish,exit}){
  const [turns,setTurns]=useState([])
  const [answer,setAnswer]=useState('')
  const [question,ask]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [playing,play]=useState(false)
  const [review,show]=useState(false)
  const request=useRef()
  const last=turns.at(-1)
  const voice=useVoice({text:review?last?.feedback:question,lang:lesson.lang,prefs,playing,onEnd:()=>play(false)})
  async function send(){
    const ctrl=request.current=new AbortController()
    play(false);setBusy(true);setError('')
    try{
      const context=lesson.slides.map(s=>s.title+' — '+s.text.slice(0,Math.floor(2800/lesson.slides.length))).join('\n').slice(0,3300)
      const res=await fetch('/api/teach',{signal:ctrl.signal,method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({topic:lesson.topic,lang:lesson.lang,context,mode:'interview',round:question?turns.length+1:0,
          previous:turns.map(t=>t.question.slice(0,180)),question,answer:answer.trim()})})
      const data=await res.json()
      if(!res.ok)throw Error(data.error)
      if(question){
        setTurns([...turns,{...data,question,answer}])
        show(true);setAnswer('')
      }
      ask(data.question);play(true)
    }catch(e){if(!ctrl.signal.aborted)setError(e.message)}
    finally{if(!ctrl.signal.aborted)setBusy(false)}
  }
  useEffect(()=>{const timer=setTimeout(send,0);return ()=>{clearTimeout(timer);request.current?.abort()}},[])
  return <section className="rounded-3xl bg-white p-6 shadow-lg grid gap-5">
    <div className="flex justify-between gap-3 flex-wrap text-violet-700 font-bold">
      <span>{lesson.topic}</span><span>{review?'Feedback':'Question'} {review?turns.length:turns.length+1} / 3</span>
    </div>
    {busy?<p role="status">{question?'Reviewing your answer…':'Preparing your interview…'}</p>:<>
      {review?<div className="grid gap-3">
        <h3>{last.score}/10 · {last.question}</h3>
        <p>{last.feedback}</p><div className="rounded-xl bg-violet-50 p-4"><h3>Sample answer</h3>{last.example}</div>
      </div>:question&&<>
        <h3>{question}</h3>
        <textarea className="w-full rounded-xl border border-violet-200 p-4" rows={4} maxLength={1000} value={answer} placeholder="Answer in your own words…" aria-label="Interview answer" onFocus={()=>play(false)} onChange={e=>setAnswer(e.target.value)}/>
        <button onClick={()=>{play(false);listen(s=>setAnswer(s.slice(0,1000)),lesson.lang)}}><Mic/>{listening?'Stop listening':'Speak answer'}</button>
      </>}
      {prefs.Voice!=='Off'&&(question||review)&&<button disabled={listening} onClick={()=>play(!playing)}><Volume2/>{playing?'Stop voice':'Listen'} {voice}</button>}
      {error&&<p role="alert">{error}</p>}
      {review?turns.length===3?<>
        <h2>Interview score · {turns.reduce((n,t)=>n+t.score,0)}/30</h2>
        {turns.map((t,i)=><details key={i}><summary className="cursor-pointer">{i+1}. {t.question} ({t.score}/10)</summary><p>{t.answer}</p>{t.feedback}</details>)}
        <button className="primary" onClick={finish}>Finish lesson</button>
      </>:<button className="primary" onClick={()=>{show(false);play(true)}}>Next question</button>
      :<button className="primary" disabled={listening||(!answer.trim()&&!!question)} onClick={send}>{error?'Retry':'Submit answer'}</button>}
    </>}
    <button onClick={exit}>Back to quiz</button>
  </section>
}
