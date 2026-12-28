import {useEffect,useRef,useState} from 'react'

export function useAnswerMic(lang,setAnswer){
  const current=useRef(null)
  const [listening,setListening]=useState(false)
  const [message,setMessage]=useState('')
  useEffect(()=>()=>current.current?.dispose(),[])

  function start(prefix=''){
    if(current.current)return
    const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
    if(!Recognition){
      setMessage('Voice input is unavailable here. Try Chrome or type your answer below.')
      return
    }
    const mic=new Recognition()
    mic.lang=lang==='Hindi'?'hi-IN':'en-IN'
    mic.continuous=true
    mic.interimResults=true
    let quiet,limit,stopping=false
    function clear(){
      clearTimeout(quiet)
      clearTimeout(limit)
    }
    function dispose(){
      clear()
      mic.onresult=mic.onend=mic.onerror=null
      current.current=null
      mic.abort()
    }
    function end(){
      clear()
      current.current=null
      setListening(false)
    }
    function stop(){
      if(stopping)return
      stopping=true
      clear()
      mic.stop()
    }
    current.current={dispose,stop}
    mic.onresult=event=>{
      const words=Array.from(event.results,r=>r[0].transcript.trim()).join(' ')
      const value=(prefix.trim()+' '+words).trim()
      setAnswer(value.slice(0,1000))
      if(stopping)return
      clearTimeout(quiet)
      if(value.length>=1000){
        setMessage('Answer reached the 1,000 character limit. Review it before submitting.')
        stop()
      }else quiet=setTimeout(stop,3500)
    }
    mic.onerror=e=>{
      if(e.error==='not-allowed'||e.error==='service-not-allowed')
        setMessage('Allow microphone access in your browser or type your answer.')
      else if(e.error!=='aborted')setMessage('Could not hear you. Try again or type your answer.')
      end()
    }
    mic.onend=end
    setMessage('')
    setListening(true)
    try{
      mic.start()
      limit=setTimeout(stop,90000)
    }catch{
      end()
      setMessage('Microphone unavailable. Try again or type your answer.')
    }
  }
  return {listening,message,start,stop:()=>current.current?.stop()}
}
