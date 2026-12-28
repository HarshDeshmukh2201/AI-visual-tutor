import {useEffect,useState} from 'react'
import {Moon,Sun} from 'lucide-react'

export default function Theme(){
  const [dark,setDark]=useState(false)
  useEffect(()=>{setDark(document.documentElement.dataset.theme==='dark')},[])
  function toggle(){
    const theme=dark?'light':'dark'
    document.documentElement.dataset.theme=theme
    setDark(!dark)
    try{localStorage.setItem('tutorTheme',theme)}catch{}
  }
  const label=dark?'Switch to light mode':'Switch to dark mode'
  return <button className="themeToggle" aria-label={label} title={label} onClick={toggle}>
    {dark?<Sun/>:<Moon/>}
  </button>
}
