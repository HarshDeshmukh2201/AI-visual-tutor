# AI Tutor Studio

AI Tutor Studio turns a topic into a narrated lesson with animated diagrams, a transcript and a quiz. After the quiz, practise explaining the topic in a three-question mock interview. Each answer gets feedback, a sample answer and a score out of 10.

The [Node.js backend](../backend/README.md) handles Gemini requests. This folder contains the Next.js 16, React 19 and Tailwind CSS 4 frontend. Both apps use JavaScript and have independent npm scripts.

## Try a demo without a key

Use Node.js 24 and npm. Run these commands from the repository root in PowerShell.

```powershell
cd frontend
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). In **Settings**, choose **English**, **Beginner** and **Narrator → Device**. Return home and select **How does DNS work?**, **Explain binary search** or **Why is the sky blue?**. These three lessons are bundled with the frontend. Choosing Device avoids sending the narration to Gemini.

## Enable AI features

Start the [backend](../backend/README.md#local-setup) in a second terminal. It needs a Gemini key for custom lessons, follow-ups, courses, interviews and Gemini narration.

The browser calls `/api/teach`. Next.js forwards requests to the backend. For the default setup, no frontend environment file is required. If you change the backend address, set this value in `frontend/.env.local` and restart Next.js.

```dotenv
BACKEND_URL=http://127.0.0.1:4000
```

Keep the Gemini key in the backend only.

## Using the classroom

- **Quick class** generates four slides for a new topic. Choose English, Hindi or Hinglish.
- **Full course** creates a plan based on your goal, prior knowledge, class length and number of classes.
- **Transcript** highlights the current sentence. Select a slide heading to replay it. On narrow screens the transcript appears below the player.
- **Player** supports captions, speed controls, fullscreen, replay and chalkboard or whiteboard views. The visuals are browser animations with selected topic images.
- **Voice** uses Gemini by default and falls back to device speech if the request fails. Voice input requires a compatible browser and microphone permission.
- **Revision** lets you bookmark slides and download notes from the Library.
- **Theme** follows the device setting on first visit. The header toggle saves your preference.

Lessons, course progress, revision bookmarks and preferences are stored in this browser's local storage. Clearing site data removes them. They do not sync between devices.

## Production build

Run these commands inside `frontend` with the intended backend address configured before building.

```powershell
npm run build
npm start
```

Start the backend separately. If demos work but custom lessons fail, check the [backend troubleshooting guide](../backend/README.md#troubleshooting).
