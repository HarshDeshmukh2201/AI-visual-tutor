import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/plus-jakarta-sans'
import './style.css'
import './brand.css'
import './theme.css'

export const metadata={icons:{icon:"/ai-tutor.svg"},title:"AI Tutor Studio | AI Visual Tutor"}
const themeScript = `try {
  document.documentElement.dataset.theme=localStorage.getItem('tutorTheme') ||
    (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')
} catch {}`

export default function Layout({children}){
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{__html:themeScript}}/></head>
    <body>{children}</body>
  </html>
}
