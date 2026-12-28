'use client'
import {visual} from './visual'
import Theme from './Theme'
import Interview from './Interview'
import Preparing from './Preparing'
import Player from './Player'
import {useState,useEffect,useRef} from 'react'
import {LibraryBig,Settings2,ArrowRight,Mic,Globe2,Zap,BookOpen,Play,ChevronLeft,ChevronRight,Sparkles,ArrowUpRight,Check,Atom} from 'lucide-react'
import Revision from './Revision'
import {examples} from './examples'

export default function App(){
const [view,V]=useState('Home'),[topic,T]=useState(''),[prefs,P]=useState({Language:'English',Level:'Beginner',Board:'Chalkboard',Speed:'1',Voice:'On',Narrator:'Gemini'}),[saved,S]=useState([]),[lesson,L]=useState(null),[index,I]=useState(0),[playing,A]=useState(false),[answer,B]=useState(null),[busy,D]=useState(false),[error,E]=useState(''),[question,Q]=useState(''),[course,C]=useState(null),[details,F]=useState({goal:'',prior:'',minutes:5,count:6}),[listening,M]=useState(false)
const pending=useRef(null)
const mic=useRef(null),lang=prefs.Language,slide=lesson?.slides[index],quiz=lesson?.quiz
useEffect(()=>{try{S(JSON.parse(localStorage.chalkly||'[]'));P(JSON.parse(localStorage.tutorPrefs||'null')||prefs)}catch{}},[])
function change(k,v){let p={...prefs,[k]:v};P(p);localStorage.tutorPrefs=JSON.stringify(p)}
function save(item){let a=[item,...saved.filter(i=>i.id!==item.id)];S(a);try{localStorage.chalkly=JSON.stringify(a)}catch{E('Browser storage full. This change is temporary.')}}
function go(v){pending.current?.abort();pending.current=null;D(false);A(false);mic.current?.abort();E('');V(v)}
function open(item,position=0){go('Classroom');L(item);I(position);B(null);Q('');A(true)}
function toggleCard(){
 const slides=lesson.slides.map((s,i)=>i===index?{...s,pinned:!s.pinned}:s)
 const updated={...lesson,slides}
 L(updated)
 save(updated)
}
function move(n){I(n);B(null);if(n>=lesson.slides.length)A(false)}
function listen(set,language=lang){
 if(listening){mic.current?.stop();return}
 A(false);E('')
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech)return E('Voice input needs a compatible browser such as Chrome.')
 const m=mic.current=new Speech();m.lang=language==='Hindi'?'hi-IN':'en-IN';m.onresult=e=>set(e.results[0][0].transcript);m.onerror=e=>e.error!=='aborted'&&E('Check microphone permission or type your question.');m.onend=()=>M(false);M(true);m.start()
}
async function generate(mode,title=topic,extra={}){
 if(busy||!title.trim())return
 const request=new AbortController()
 pending.current=request
 window.scrollTo(0,0)
 A(false);D({mode,title:extra.question||title});E('')
 try{
 let sample=mode==='quick'&&lang==='English'&&prefs.Level==='Beginner'&&examples.find(i=>i.topic===title.trim())
 let data=sample
 if(!data){
 const res=await fetch('/api/teach',{signal:request.signal,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({topic:title,mode,lang,level:prefs.Level,...extra})})
 data=await res.json();if(!res.ok)throw Error(data.error)
 }
 const photo=visual(data.slides?.[0],title)
 if(photo && mode!=='plan'){
   const image=new Image()
   image.src='/'+photo+'.webp'
   await image.decode().catch(()=>{})
 }
 if(request.signal.aborted)return
 let item={...data,id:crypto.randomUUID(),topic:title,lang:extra.lang||lang}
 if(mode==='plan'){item={...item,...details,done:[]};go('Course');C(item);save(item)}
 else if(mode==='followup'){let next={...lesson,slides:[...lesson.slides.slice(0,index+1),...data.slides,...lesson.slides.slice(index+1)]};L(next);save(next);Q('');I(index+1);A(true)}
 else{
 if(mode==='class'){item.parent=course.id;item.number=extra.number}
 save(item);open(item)
 }
 }catch(e){if(!request.signal.aborted)E(e.message)}finally{if(pending.current===request){pending.current=null;D(false)}}
}
function finish(){
 let p=saved.find(x=>x.id===lesson.parent)
 if(p){p={...p,done:[...new Set([...p.done,lesson.number])]};save(p);C(p);go('Course')}else go('Home')
}
const languages=<div className="flex items-center justify-center gap-2 flex-wrap text-sm"><Globe2 size={17}/>Teach me in <div className="switch">{['English','हिन्दी','Hinglish'].map((x,i)=>{let v=i===1?'Hindi':x;return <button key={v} className={lang===v?'active':''} onClick={()=>change('Language',v)}>{x}</button>})}</div></div>
const field=(follow=false)=><form className="entry" onSubmit={e=>{e.preventDefault();follow?generate('followup',lesson.topic,{question,context:slide.text,lang:lesson.lang}):generate('quick')}}>
<input required maxLength={400} aria-label={follow?'Question':'Topic'} placeholder={listening?'Listening…':follow?'Ask a follow-up question…':'What would you like to learn?'} value={follow?question:topic} onFocus={()=>follow&&A(false)} onChange={e=>follow?Q(e.target.value):T(e.target.value)}/>
<button type="button" aria-label="Voice input" className={listening?'text-red-500':'text-gray-500'} onClick={()=>listen(follow?Q:T,follow?lesson.lang:lang)}><Mic size={21}/></button>
<button aria-label={follow?"Ask":"Start class"} className="primary" disabled={busy||follow&&!question.trim()}><span>{follow?'Ask':'Start class'}</span><ArrowRight size={19}/></button></form>
return <><header><nav><button onClick={()=>go('Home')} className="brand"><img alt="" src="/ai-tutor.svg" width="44" height="44"/><span>AI Tutor <i>Studio</i></span></button>
<button onClick={()=>go('Library')}><LibraryBig/>Library</button><button onClick={()=>go('Settings')}><Settings2/>Settings</button><Theme/></nav></header>
<main className={view==='Classroom'&&slide&&!busy?'classroom':''}>{busy?<><button className="mb-5" onClick={()=>go(view)}><ChevronLeft/> Cancel</button><h2 className="mb-5 wrap-anywhere">{busy.title}</h2><Preparing {...busy}/></>:view==='Home'?<>
<section className="hero">
<div className="doodle left"><Atom size={80} strokeWidth={1.4}/><i>✦</i></div>
<svg className="doodle plane" viewBox="0 0 160 120" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"><path d="M55 42L146 9 119 84 94 61 78 78 79 53Z" fill="#ebe5ff"/><path d="M79 53L146 9 94 61 78 78"/><path strokeDasharray="6 6" d="M73 83Q12 136 29 83T0 96"/></svg>
<div className="badge"><Sparkles size={16}/> AI visual tutor</div>
<h1>See how it <em>works.</em></h1>
<p>Turn a question into an animated lesson, explained in your language.</p>
{field()}
<div className="suggestions">{examples.map(x=><button key={x.topic} onClick={()=>{T(x.topic);generate('quick',x.topic)}}>{x.topic}<ArrowUpRight size={14}/></button>)}</div>
{languages}</section>
<div className="cards">{['Quick class','Full course'].map((x,i)=><button key={x} className={'card c'+i} onClick={()=>i?go('Plan a course'):topic.trim()?generate('quick'):document.querySelector('input').focus()}>
<b>{i?<BookOpen/>:<Zap/>}</b><h2>{x}</h2><p>{i?'Follow a structured plan with bite-sized lessons and saved progress.':'Explore one topic in minutes. Ask questions anytime by voice or text.'}</p><strong>{i?'Plan a course':'Open classroom'} <ArrowRight size={18}/></strong><Art books={i}/></button>)}</div>
</>:<>
<button className="mb-5" onClick={()=>go('Home')}><ChevronLeft/> Home</button>
<h2 className="mb-5">{view==='Classroom'?lesson.topic:view==='Course'?course.topic:view}</h2>
{view==='Settings'&&Object.entries({Language:['English','Hindi','Hinglish'],Level:['Beginner','Intermediate','Expert'],Speed:['0.75','1','1.25','1.5'],Voice:['On','Off'],Narrator:['Gemini','Device'],Board:['Chalkboard','Whiteboard']}).map(([k,a])=><label key={k}>{k}<select value={prefs[k]||'Gemini'} onChange={e=>change(k,e.target.value)}>{a.map(v=><option key={v}>{v}</option>)}</select></label>)}
{view==='Library'&&<Revision saved={saved} open={open}/>}
{view==='Library'&&['Courses','Quick classes'].map((x,i)=><section key={x} className="mb-8"><h3>{x}</h3>{saved.filter(a=>!a.parent&&!!a.classes===!i).map(a=><button className="row" key={a.id} onClick={()=>i?open(a):(C(a),go('Course'))}>{a.topic} · {i?a.lang:a.done.length+'/'+a.classes.length}<ChevronRight/></button>)}<button className="primary mt-4" onClick={()=>go(i?'Home':'Plan a course')}>New {i?'class':'course'}</button></section>)}
{view==='Plan a course'&&<form className="grid gap-4" onSubmit={e=>{e.preventDefault();generate('plan',topic,details)}}>
<label>Topic<input required maxLength={300} value={topic} onChange={e=>T(e.target.value)}/></label>
{Object.entries({goal:'Goal (optional)',prior:'Already know (optional)',minutes:'Minutes per class',count:'Number of classes'}).map(([k,v])=><label key={k}>{v}{typeof details[k]==='number'?<select value={details[k]} onChange={e=>F({...details,[k]:+e.target.value})}>{(k==='minutes'?[5,10,15]:[6,12,18,30,48]).map(n=><option key={n}>{n}</option>)}</select>:<input maxLength={500} value={details[k]} onChange={e=>F({...details,[k]:e.target.value})}/>}</label>)}
{languages}<button className="primary">Create plan <ArrowRight/></button></form>}
{view==='Course'&&<><p>{course.done.length} of {course.classes.length} complete · {course.minutes} min each</p>{course.classes.map((c,i)=><div key={i}>{course.classes[i-1]?.section!==c.section&&<h3 className="mt-6">{c.section}</h3>}<button className="row" onClick={()=>{let existing=saved.find(a=>a.parent===course.id&&a.number===i);existing?open(existing):generate('class',c.title,{course:course.topic,number:i,minutes:course.minutes,goal:course.goal,prior:course.prior,lang:course.lang})}}>{i+1}. {c.title}{course.done.includes(i)?<Check/>:<Play/>}</button></div>)}</>}
{view==='Mock interview'&&<Interview {...{lesson,prefs,finish}} exit={()=>go('Classroom')}/>}
{view==='Classroom'&&(slide?<><Player {...{lesson,index,playing,prefs,change,move,toggleCard}} setPlaying={A}/>{field(true)}</>:<><h3>Quick quiz · {quiz.question}</h3>{quiz.options.map((x,i)=><button key={i} className="row" onClick={()=>B(i)}>{x}{answer===i&&<Check/>}</button>)}{answer!==null&&<p className="my-5">{answer===quiz.answer?'Correct!':'Answer: '+quiz.options[quiz.answer]} {quiz.why}</p>}<div className="flex flex-wrap gap-4 mt-6"><button className="primary" onClick={()=>go('Mock interview')}>Voice mock interview ? 3 questions</button><button onClick={()=>open(lesson)}>Replay</button><button className="primary" onClick={finish}>Finish lesson</button></div><p className="mt-3 text-sm">In a voice interview, the tutor reads each question and then turns on your microphone. Review your words before submitting.</p></>)}
</>}
{error&&<button role="alert" className="notice" onClick={()=>E('')}>{error} ×</button>}

</main></>}
function Art({books}){return <svg className="art" viewBox="0 0 160 155" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" fill="none" strokeLinecap="round">
<path d="M18 33v14m-7-7h14m110 68v14m-7-7h14M116 15v10m-5-5h10"/>
{books?<g transform="rotate(9 80 80)"><path fill="#86dac4" d="M18 97l68-19 55 17v20l-68 22-55-20z"/><path fill="white" d="M22 101l51 16 64-19v13l-64 21-51-17z"/><path fill="#ffcf74" d="M28 73l65-20 47 16v22l-66 21-46-18z"/><path fill="white" d="M32 78l42 14 62-19v14l-62 20-42-16z"/><path fill="#6fd3b5" d="M15 49L82 28l52 16v22L67 87 15 70z"/><path fill="white" d="M19 54l48 15 63-20v13L67 82 19 67z"/><path d="M16 49l51 16 66-21M47 48l37-11"/><path fill="#ffa274" d="M91 59v27l6-7 7 3V55z"/></g>:<g transform="rotate(-9 80 80)"><path d="M64 92l-22 48m50-48l22 48M78 26v-9" strokeWidth="6"/><rect x="21" y="29" width="119" height="84" rx="7" fill="#bcaaff"/><rect x="28" y="36" width="105" height="70" rx="4" fill="#fff"/><path d="M43 91V50m0 41h72M51 80q14-33 27-13t31-18m-10 4 11-5 2 11"/><path d="M18 114h126m-43-11h18" strokeWidth="5"/></g>}</svg>}
