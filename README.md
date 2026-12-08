# TeachSlides PH

**AI-powered lesson decks for Filipino classrooms.**

TeachSlides PH is a Windows desktop app that turns a lesson idea into an editable, classroom-ready slide deck for Philippine junior and senior high school. It works with your own AI API key, and it still works completely offline with a structured draft generator.

Built for DepEd / MATATAG classrooms — Grades 7–12, any subject.

![Create view](docs/screenshots/create.jpg)

## Download

Grab the latest Windows build from the [Releases page](https://github.com/fsocietyshinjuu/teachslides-ph/releases/latest):

| File | Use it when |
| --- | --- |
| `TeachSlides-PH-Setup-1.0.0.exe` | You want a normal installer with Start Menu and desktop shortcuts. |
| `TeachSlides-PH-Portable-1.0.0.exe` | You want a single portable `.exe` — useful on shared or school computers. |

Windows 10 or 11, 64-bit. No account, subscription, or bundled API key is required.

## What it does

- **Lesson-aware generation.** Enter a topic, subject, grade level, quarter, language, and teaching approach. TeachSlides drafts objectives, a lesson flow, teacher notes, activities, a quick check, and a closing task.
- **5 teaching approaches.** 5E Inquiry, 4A's, direct instruction, guided inquiry, and differentiated instruction.
- **English, Filipino, or bilingual.** Bilingual decks keep the slides in English and add Filipino prompts in the teacher notes.
- **6 Philippine-themed looks.** Sampaguita, Sinag, Binhi, Bangka, T'nalak, and Agham.
- **Editable first draft, not a locked template.** Change the layout, title, bullets, teacher notes, theme, and slide order. Autosave keeps your work safe.
- **Real exports.** PowerPoint (`.pptx`) with speaker notes, a print-ready PDF handout, or a `.json` lesson file you can back up and import later.
- **Presenter mode.** Full-screen slides with a teacher-notes panel and keyboard navigation.
- **Private by design.** Lessons and settings stay on your PC. Your API key is encrypted with the Windows credential vault through Electron `safeStorage`.

| Editor | Presenter |
| --- | --- |
| ![Editor](docs/screenshots/editor.jpg) | ![Presenter](docs/screenshots/presenter.jpg) |

| Lesson library | Settings |
| --- | --- |
| ![Lesson library](docs/screenshots/lessons.jpg) | ![Settings](docs/screenshots/settings.jpg) |

## AI providers

TeachSlides uses the OpenAI-compatible `/chat/completions` API, so you can connect:

- OpenAI
- OpenRouter
- Google Gemini (OpenAI-compatible endpoint)
- Groq
- Ollama or another local server
- Any custom OpenAI-compatible base URL

Open **Settings → AI provider**, choose a preset, paste your key (not needed for most local servers), and use **Test connection**. If a request fails, TeachSlides falls back to an editable offline draft and tells you what happened.

The app does not ship with an API key and does not send your lessons anywhere except the provider you configure.

## Development

Requires Node.js 20+ and npm.

```bash
git clone https://github.com/fsocietyshinjuu/teachslides-ph.git
cd teachslides-ph
npm install
npm run dev
```

`npm run dev` starts Vite and launches Electron against the dev server.

### Useful scripts

```bash
npm run build          # build the renderer into renderer-dist/
npm run smoke          # build, launch Electron, verify UI + IPC, and exit
npm run test:generator # exercise every approach at 8, 12, and 20 slides
npm run test:export    # build a sample PPTX and print HTML
npm run test:pdf       # render the sample deck through Chromium's PDF engine
npm run icon           # regenerate build/icon.png and build/icon.ico
npm run dist           # build NSIS installer + portable exe
```

You can also preview the renderer without Electron:

```bash
npx vite
```

The browser preview uses a small `localStorage` mock (`src/lib/mockBridge.js`) and cannot call AI or save files.

## Project structure

```
electron/            Electron main process
  main.cjs           window, menu, IPC, smoke test
  preload.cjs        safe window.teach bridge
  store.cjs          settings + lesson persistence, sample seeding
  ai.cjs             prompts, provider calls, JSON normalization
  pptx-builder.cjs   PowerPoint renderer
  export.cjs         save dialogs, PPTX + PDF export
  sample-deck.cjs    first-run sample lesson
src/                 React renderer
  components/        views, editor, slide canvas, presenter
  lib/               curriculum, themes, providers, AI + offline generators
  styles/            app shell and scalable slide styles
scripts/             icon, generator, and export checks
```

Lessons are plain JSON files. Settings and lessons live in Electron's `userData` folder — open **Settings → Open data folder** to find them. On Windows this is usually:

```
%APPDATA%\TeachSlides PH\
  settings.json
  lessons\<lesson-id>.json
```

## Privacy

- No TeachSlides server exists. The app makes network requests only when you test or use an AI provider.
- Lesson files and settings never leave your computer unless you export or share them.
- API keys are encrypted with Windows DPAPI via Electron `safeStorage` when available. On systems without a credential vault, the app falls back to a local, base64-encoded value inside your user profile — still local, but not encrypted at rest.
- PDF export uses Chromium's print engine locally. PPTX export is generated locally with `pptxgenjs`.

## Limitations

- AI output is a first draft. Always review content for accuracy, grade-level fit, and local context before class.
- The offline generator produces a pedagogically sequenced but generic draft. AI mode is better at topic-specific examples.
- The app targets Windows x64. The renderer is portable to macOS/Linux, but installers are only built for Windows.
- PDF handouts are print-oriented; edit the `.pptx` if you need to change layout after export.

## Contributing

Issues and pull requests are welcome at [github.com/fsocietyshinjuu/teachslides-ph](https://github.com/fsocietyshinjuu/teachslides-ph). If you find a content or curriculum problem, include the subject, grade level, and the slide text so it can be reproduced.

## License

MIT © 2026 Shinjuu. See [LICENSE](LICENSE).

TeachSlides PH is an independent project and is not affiliated with or endorsed by the Department of Education of the Philippines.
