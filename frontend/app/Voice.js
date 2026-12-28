import {useEffect,useRef,useState} from 'react'

export function useVoice({text,lang,prefs,playing,onEnd,onTime,onUnavailable}){
  const [state,set]=useState('')
  const events=useRef({})
  const cache=useRef({})
  useEffect(()=>{events.current={onEnd,onTime,onUnavailable}})
  const engine=prefs.Narrator||'Gemini'
  useEffect(()=>{
    if(!playing||prefs.Voice==='Off'||!text){set('');return}
    const controller=new AbortController()
    let player,active=true,timer
    function finish(){if(active){set('');events.current.onEnd?.()}}
    function fallback(){
      if(!active)return
      set('Device voice')
      const synth=window.speechSynthesis
      function silent(){
        if(active&&events.current.onUnavailable)return events.current.onUnavailable()
        if(active)timer=setTimeout(finish,Math.max(2000,text.split(/\s+/).length*450/+prefs.Speed))
      }
      if(!synth)return silent()
      const u=new SpeechSynthesisUtterance(text)
      u.lang=lang==='Hindi'?'hi-IN':'en-IN'
      const voices=synth.getVoices().filter(v=>v.lang.replace('_','-')===u.lang)
      u.voice=voices.find(v=>/natural|neural|google|premium/i.test(v.name))||voices[0]||null
      u.rate=+prefs.Speed*.96
      u.onboundary=e=>events.current.onTime?.(e.charIndex/text.length)
      u.onend=finish
      u.onerror=silent
      synth.speak(u)
    }
    async function speak(){
      if(engine==='Device')return fallback()
      set('Preparing voice…')
      if(cache.current.text!==text){
        const res=await fetch('/api/teach',{method:'POST',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(15000)]),
          headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'speech',topic:'Narration',text,lang})})
        if(!res.ok)throw Error()
        const {audio}=await res.json()
        if(!active)return
        cache.current={text,src:'data:audio/wav;base64,'+audio,time:0}
      }
      player=new Audio(cache.current.src)
      player.playbackRate=+prefs.Speed
      player.currentTime=cache.current.time
      player.ontimeupdate=()=>{if(active&&player.duration)events.current.onTime?.(player.currentTime/player.duration)}
      player.onended=()=>{cache.current.time=0;finish()}
      await player.play()
      if(active)set('Gemini voice')
    }
    speak().catch(fallback)
    return ()=>{
      active=false
      controller.abort()
      clearTimeout(timer)
      if(player){cache.current.time=player.ended?0:player.currentTime;player.pause()}
      window.speechSynthesis?.cancel()
    }
  },[text,lang,playing,engine,prefs.Speed,prefs.Voice])
  return state
}
