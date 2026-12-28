# AI Tutor Studio backend

This Node.js HTTP service handles lessons, course plans, follow-up questions, mock interviews and speech for the [AI Tutor Studio frontend](../frontend/README.md). It uses built-in Node.js APIs and has no third-party runtime dependencies.

## Local setup

Use Node.js 24. Open PowerShell at the repository root.

```powershell
cd backend
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Open `backend/.env.local` and enter your own Gemini API key. Keep this file private. The example below shows the defaults with a placeholder key.

```dotenv
GEMINI_API_KEY=your_gemini_key_here
GEMINI_MODEL=gemini-flash-lite-latest
PORT=4000
```

Run `npm run dev` for watch mode or `npm start` for normal operation. Restart after changing environment variables. The server listens on `127.0.0.1`. If you change the port, update the frontend's `BACKEND_URL` as well.

## API

Send JSON to `POST /api/teach` with the header `Content-Type: application/json`. Include a non-empty `topic` for every mode.

| Mode | Additional input | Output |
| --- | --- | --- |
| `quick` | `lang`, `level` | Four slides and a quiz |
| `plan` | `goal`, `prior`, `count`, `minutes`, `lang` | Classes grouped by section |
| `class` | `course`, `number`, `minutes`, `goal`, `prior`, `lang` | Lesson slides and a quiz |
| `followup` | `question`, `context`, `lang` | Additional slides and quiz data |
| `interview` | `context`, `lang`, `round`, `previous`, `question`, `answer` | First question or feedback, score, sample answer and next question |
| `speech` | `text`, `lang` | Base64-encoded WAV in `audio` |

Start an interview at round 0 with no answer. Submit answers in rounds 1 through 3. The frontend tracks prior questions and totals the three scores. Speech uses `gemini-3.1-flash-tts-preview` separately from the configured text model.

## Test a lesson

With the server running, execute this in another PowerShell terminal. The request uses Gemini quota.

```powershell
$body = @{
    topic = 'How does evaporation work?'
    mode = 'quick'
    lang = 'English'
    level = 'Beginner'
} | ConvertTo-Json
$lesson = Invoke-RestMethod -Uri 'http://127.0.0.1:4000/api/teach' -Method Post -ContentType 'application/json' -Body $body
$lesson.slides.title
$lesson.quiz.question
```

## Troubleshooting

- **Connection refused** — Check that the backend is running and the frontend points to the same host and port.
- **400 or 413** — Check the topic and shorten the request. The HTTP body limit is 24,576 bytes. Serialized JSON is limited to 6,000 characters and narration to 1,800 characters.
- **429** — Check Gemini usage and rate limits before retrying.
- **502, 503 or 504** — Read the returned `error` field. Verify the API key, model availability and connection. Retry later if Gemini is busy.

## Deployment notes

The browser reaches this service through the Next.js rewrite. If the apps run on separate hosts, configure a backend address reachable from the frontend server. The current service binds to loopback. The API has no built-in authentication or per-user rate limiting. Protect the route before public deployment to control quota usage.
