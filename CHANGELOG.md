# Changelog

All notable changes to TeachSlides PH are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [1.0.0] — 2026-12-08

### Added

- Initial Windows desktop release (NSIS installer and portable `.exe`).
- AI deck generation through any OpenAI-compatible provider, with presets for OpenAI, OpenRouter, Gemini, Groq, and Ollama.
- Full offline draft generator for 5E Inquiry, 4A's, direct instruction, guided inquiry, and differentiated instruction.
- Three Term DLL Planner — plan lessons across Term 1 (Q1–Q2), Term 2 (Q3), and Term 3 (Q4) with term-aware subtitles and metadata.
- English, Filipino, and bilingual deck modes.
- Six themes: Sampaguita, Sinag, Binhi, Bangka, T'nalak, and Agham.
- Slide editor with layouts for title, objectives, sections, content, activities, assessments, quick checks, summaries, quotes, and closing slides.
- Teacher notes on every slide, plus AI rewrite actions (simplify, shorten, add examples, translate to Filipino, add depth).
- Local lesson library with search, duplicate, delete, and JSON import/export.
- PowerPoint export with speaker notes, PDF handout export, and full-screen presenter mode.
- Local-first storage of lessons and settings, with API keys protected by Electron `safeStorage` where available.
- First-run sample lesson: "Climate Change and Our Community" (Grade 10 Science).
- GitHub Actions workflow that builds both Windows artifacts and publishes tagged releases.
- Interactive PPT Generator — fully customizable exported .pptx with editable layouts, teacher notes, and per-slide rewrite actions.
