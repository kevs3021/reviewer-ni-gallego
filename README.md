# Reviewer ni Gallego

Reviewer ni Gallego is an Angular 18 app that turns study materials into interactive learning experiences. It can generate quizzes, create reviewer notes, preview PPTX files, and run a competitive game mode for review sessions.

## Features

- Upload PDF, DOCX, or PPTX files
- Generate quizzes from one or more files
- Generate reviewer notes with key points, keywords, and summaries
- Save content locally with IndexedDB and sync quizzes to Firebase
- Play a competitive single-device quiz mode with scoring and confetti
- Preview sample PPTX content in the simulation page
- Export reviewer content as PDF
- Switch between light and dark themes

## Tech Stack

- Angular 18
- Angular Signals
- Tailwind CSS
- Firebase Authentication, Firestore, and Functions
- Capacitor
- PDF.js, JSZip, jsPDF, pptx-preview, GSAP

## Prerequisites

- Node.js 18 or newer
- npm 9 or newer
- A Firebase project
- An AI API endpoint compatible with the app configuration

## Setup

1. Clone the repository.
2. Install dependencies in the Angular app and the Firebase functions folder:

```bash
cd reviewer-ni-gallego
npm install
cd functions
npm install
```

3. Configure Firebase and AI settings in `src/environments/environment.ts`.
4. If you plan to publish the repo, replace any local secrets with your own values before pushing.

## Environment Configuration

The app expects Firebase and AI settings in `src/environments/environment.ts`.

- `firebase`: Firebase project settings used by AngularFire
- `ai`: AI provider settings used for quiz and reviewer generation

Keep private keys out of public repositories. Use your own Firebase project and AI credentials when deploying.

## Available Scripts

From the Angular app directory:

```bash
npm start
npm run build
npm test
npm run watch
npm run emulators
npm run deploy:hosting
npm run deploy:functions
```

From the `functions` directory:

```bash
npm run serve
npm run deploy
```

## Development

Start the Angular app:

```bash
npm start
```

Then open:

```bash
http://localhost:4200
```

## Build

```bash
npm run build
```

The production build is written to `dist/reviewer-ni-gallego`.

## Firebase

This project uses Firebase for:

- Authentication
- Firestore quiz storage
- Cloud Functions

If you are deploying to a new Firebase project, update the project settings and verify your Firestore rules and Functions configuration.

## Project Notes

- The landing pages are under `src/app/landing`
- The main app routes are under `src/app/features`
- Shared UI pieces are under `src/app/shared`
- Core services and data models are under `src/app/core`

## License

No license has been specified yet. Add one before publishing publicly if needed.
