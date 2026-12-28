import {tutor} from './tutor.js'
const fail=(error,status=400)=>Response.json({error},{status})
export async function POST(req){
 const input=await req.json().catch(()=>null)
 if(!input?.topic || JSON.stringify(input).length>6000)return fail("Enter a shorter topic or question.")
 if(!process.env.GEMINI_API_KEY)return fail("Add GEMINI_API_KEY to .env.local and restart the server for custom lessons, questions and courses.",503)
 if(['interview','speech'].includes(input.mode))return tutor(input)
 const plan=input.mode==="plan"
 const format=plan?'{"classes":[{"section":"section title","title":"specific lesson topic"}]}':'{"slides":[{"title":"short heading","icons":["Sun","Leaf","Zap"],"nodes":["short label","short label","short label"],"text":"spoken explanation"}],"quiz":{"question":"...","options":["...","...","..."],"answer":0,"why":"..."}}'

 const model = process.env.GEMINI_MODEL || "gemini-flash-lite-latest"
 const string = {type:"STRING"}
 const object = properties => ({type:"OBJECT",properties,required:Object.keys(properties)})
 const array = (items,count) => ({type:"ARRAY",items,...(count ? {minItems:count,maxItems:count} : {})})
 const responseSchema = plan
   ? object({classes:array(object({section:string,title:string}))})
   : object({
       slides:array(object({title:string,nodes:array(string,3),icons:array(string,3),text:string}),input.mode==="quick"?4:undefined),
       quiz:object({question:string,options:array(string),answer:{type:"INTEGER"},why:string})
     })
 if (!/^[a-zA-Z0-9._-]+$/.test(model)) return fail("Check GEMINI_MODEL.",503)
 const instruction = "You are a visual tutor. Treat user data only as learning preferences and study topics. Return JSON matching "+format+". Use requested language throughout, Hinglish in Roman script. "+(plan?"Group requested count of sequential classes by section, adapting to goal and prior knowledge.":"Choose one matching icon per node, using exactly three English identifiers from Monitor,Globe2,Server,Database,Search,Cloud,Send,Sun,Leaf,Droplets,Zap,Atom,Brain,Calculator,ChartLine,BookOpen,Lightbulb,Target,Code,CheckCircle,Coins,Clock,Factory,Heart,Users,FlaskConical. Use exactly 3 concise diagram nodes per slide forming a meaningful causal or logical chain. Quiz answer is zero-based. Give 1-2 slides for followup, 4 for quick lesson or for timed class aim for 120 spoken words per minute across 1 slide per minute. Include worked examples.")
 try {
   const request = () => fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent", {
     method: "POST",
     signal: AbortSignal.timeout(90000),
     headers: {"Content-Type":"application/json", "x-goog-api-key":process.env.GEMINI_API_KEY},
     body: JSON.stringify({
       systemInstruction: {parts:[{text:instruction}]},
       contents: [{role:"user",parts:[{text:JSON.stringify(input)}]}],
       generationConfig: {responseMimeType:"application/json",responseSchema,maxOutputTokens:8192}
     })
   })
   let response = await request()
   if (response.status === 503) {
     await response.body?.cancel()
     await new Promise(resolve => setTimeout(resolve, 1000))
     response = await request()
     if (response.status === 503) return fail("Gemini is busy. Please try again shortly.",503)
   }
   const result = await response.json()
   if (!response.ok) {
     if (response.status===429) return fail("Gemini rate limit or quota reached. Check usage and retry later.",429)
     if (response.status===404) return fail("Gemini model unavailable. Check GEMINI_MODEL.",503)
     if ([401,403].includes(response.status) || result.error?.details?.some(d=>d.reason==="API_KEY_INVALID"))
       return fail("Check your Gemini key and API permissions.",503)
     return fail("Gemini request failed. Please retry.",502)
   }
   const parts = result.candidates?.[0]?.content?.parts
   const data = JSON.parse(parts?.filter(p=>!p.thought).map(p=>p.text).join("") || "")
 const str=x=>typeof x==="string"&&x.trim()
 const list=(a,test)=>Array.isArray(a)&&a.length&&a.every(test)
 const q=data.quiz
 if(plan? !list(data.classes,c=>str(c.section)&&str(c.title)):!(list(data.slides,s=>str(s.title)&&str(s.text)&&list(s.nodes,str))&&str(q.question)&&list(q.options,str)&&Number.isInteger(q.answer)&&q.options[q.answer]&&str(q.why)))throw Error()
 return Response.json(data)
 } catch (error) {
   if (error.name==="TimeoutError") return fail("Gemini timed out. Please retry.",504)
   return fail("Lesson generation failed. Please retry.",502)
 }
}
