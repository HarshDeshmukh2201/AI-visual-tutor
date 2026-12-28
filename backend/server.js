import { createServer } from "node:http"
import { POST } from "./teach.js"

const port = Number(process.env.PORT || 4000)
createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json")
  function fail(status, error) {
    res.writeHead(status).end(JSON.stringify({ error }))
  }
  if (req.url !== "/api/teach") return fail(404, "Unknown route")
  if (req.method !== "POST") return fail(405, "Use POST")
  if (!req.headers["content-type"]?.startsWith("application/json")) {
    return fail(415, "Expected JSON")
  }
  try {
    const chunks = []
    let size = 0
    for await (const chunk of req) {
      size += chunk.length
      if (size > 24576) return fail(413, "Request too large")
      chunks.push(chunk)
    }
    const result = await POST(new Request("http://localhost/api/teach", {
      method: "POST", body: Buffer.concat(chunks)
    }))
    res.writeHead(result.status).end(await result.text())
  } catch {
    fail(500, "Unable to process request")
  }
}).listen(port, "127.0.0.1", () => console.log("Tutor API listening on port", port))
