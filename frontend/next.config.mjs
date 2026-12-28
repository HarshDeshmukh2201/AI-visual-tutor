export default {
  outputFileTracingRoot: import.meta.dirname,
  async rewrites() {
    const backend = process.env.BACKEND_URL || "http://127.0.0.1:4000"
    return [{ source: "/api/teach", destination: backend + "/api/teach" }]
  }
}

