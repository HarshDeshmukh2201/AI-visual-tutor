import { Download, Bookmark, Play } from "lucide-react"

export default function Revision({ saved, open }) {
  const cards = saved.flatMap(lesson =>
    lesson.slides?.flatMap((slide, index) =>
      slide.pinned ? [{ lesson, slide, index }] : []
    ) ?? []
  )

  function download() {
    const notes = cards.map(({ lesson, slide }) =>
      [lesson.topic, slide.title, slide.nodes.join(" → "), slide.text].join("\n")
    ).join("\n\n")
    const link = document.createElement("a")
    link.href = URL.createObjectURL(new Blob([notes], { type: "text/plain;charset=utf-8" }))
    link.download = "AI-Tutor-Studio-revision.txt"
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  return (
    <section className="mb-8 rounded-3xl bg-violet-100/70 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2"><Bookmark size={19}/> Revision ({cards.length})</h3>
        {cards.length > 0 && <button className="text-sm text-violet-700" onClick={download}>
          <Download size={16}/> Download notes
        </button>}
      </div>
      {!cards.length && <p className="mt-2 text-sm">Choose “Save for revision” under any slide to keep it here.</p>}
      {cards.map(({ lesson, slide, index }) =>
        <details key={lesson.id + "-" + index} className="mt-3 rounded-xl bg-white p-4">
          <summary className="cursor-pointer font-semibold">{slide.title} · {lesson.topic}</summary>
          <p className="my-3 font-semibold text-violet-700">{slide.nodes.join(" → ")}</p>
          <p>{slide.text}</p>
          <button className="mt-4 text-sm text-violet-700" onClick={() => open(lesson, index)}>
            <Play size={16}/> Replay from here
          </button>
        </details>
      )}
    </section>
  )
}
