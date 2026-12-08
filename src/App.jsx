import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import CreateView from './components/CreateView.jsx';
import LessonsView from './components/LessonsView.jsx';
import SettingsView from './components/SettingsView.jsx';
import EditorView from './components/EditorView.jsx';
import Presenter from './components/Presenter.jsx';
import Toasts from './components/Toasts.jsx';
import { AboutDialog } from './components/Modals.jsx';
import BrandMark from './components/Brand.jsx';
import { generateOfflineDeck } from './lib/offline.js';
import { generateWithAI, rewriteSlideWithAI } from './lib/ai.js';
import { getTheme } from './lib/themes.js';
import { createMockBridge } from './lib/mockBridge.js';

const STEPS = [
  'Reading your lesson details',
  'Aligning objectives with the curriculum',
  'Writing slides and Philippine examples',
  'Adding teacher notes and checks for understanding',
  'Polishing the layout',
];

function summaryFromDeck(deck, saved) {
  return {
    id: deck.id,
    title: deck.title || 'Untitled lesson',
    subtitle: deck.subtitle || '',
    term: deck.term || 'term1',
    subject: deck.subject,
    subjectLabel: deck.subjectLabel,
    gradeLevel: deck.gradeLevel,
    quarter: deck.quarter,
    themeId: deck.themeId,
    slideCount: deck.slides?.length || 0,
    source: deck.source || 'offline',
    model: deck.model || '',
    createdAt: saved?.createdAt || deck.createdAt,
    updatedAt: saved?.updatedAt || deck.updatedAt || new Date().toISOString(),
    firstSlide: deck.slides?.[0] || null,
    meta: deck.meta || {},
  };
}

function GeneratingOverlay({ mode, step }) {
  const isAi = mode === 'ai';
  return (
    <div className="overlay">
      <div className="busy-card" role="status" aria-live="polite">
        <div className="busy-head">
          <div className="busy-sun" />
          <div>
            <h2>{isAi ? 'Writing your lesson with AI' : 'Building your editable draft'}</h2>
            <p className="busy-sub">
              {isAi
                ? 'This usually takes 20–60 seconds, depending on your provider.'
                : 'Structuring a lesson you can edit in minutes.'}
            </p>
          </div>
        </div>
        <div className="busy-steps">
          {STEPS.map((label, index) => (
            <div
              key={label}
              className={`busy-step ${index < step ? 'done' : ''} ${index === step ? 'current' : ''}`}
            >
              <span className="step-dot">{index < step ? '✓' : ''}</span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const bridge = useMemo(() => window.teach || createMockBridge(), []);
  const [view, setView] = useState('create');
  const [settings, setSettings] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [appInfo, setAppInfo] = useState(null);
  const [deck, setDeck] = useState(null);
  const [ready, setReady] = useState(false);
  const [saveState, setSaveState] = useState('saved');
  const [busy, setBusy] = useState(null);
  const [presenting, setPresenting] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [exporting, setExporting] = useState(null);
  const [rewritingId, setRewritingId] = useState(null);
  const [loadError, setLoadError] = useState('');
  const toastCounter = useRef(0);
  const deckRef = useRef(deck);
  deckRef.current = deck;

  const pushToast = useCallback((toast) => {
    const id = ++toastCounter.current;
    setToasts((current) => [...current, { id, ...toast }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, toast.duration || 6500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const refreshLessons = useCallback(async () => {
    try {
      const list = await bridge.lessons.list();
      setLessons(list);
    } catch (error) {
      pushToast({ kind: 'error', title: 'Could not read lessons', message: error.message });
    }
  }, [bridge, pushToast]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [nextSettings, nextLessons, info] = await Promise.all([
          bridge.settings.get(),
          bridge.lessons.list(),
          bridge.app.info(),
        ]);
        if (!alive) return;
        setSettings(nextSettings);
        setLessons(nextLessons);
        setAppInfo(info);
        setReady(true);
      } catch (error) {
        if (!alive) return;
        setLoadError(error.message || 'TeachSlides could not start.');
        setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [bridge]);

  // Debounced autosave. Every edit is written to the lesson folder shortly after
  // typing stops, so there is no "unsaved work" trap.
  useEffect(() => {
    if (!deck || view !== 'editor' || !deck.slides?.length) return undefined;
    setSaveState('saving');
    const timer = window.setTimeout(async () => {
      try {
        const saved = await bridge.lessons.save(deck);
        setSaveState('saved');
        setLessons((current) => {
          const summary = summaryFromDeck(deck, saved);
          return [summary, ...current.filter((item) => item.id !== deck.id)].sort((a, b) =>
            String(b.updatedAt).localeCompare(String(a.updatedAt))
          );
        });
      } catch {
        setSaveState('error');
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [deck, view, bridge]);

  const handleGenerate = useCallback(
    async (form, mode) => {
      const profile = {
        teacherName: settings?.teacherName || '',
        schoolName: settings?.schoolName || '',
        region: settings?.region || '',
      };
      setBusy({ mode, step: 0 });
      const timer = window.setInterval(() => {
        setBusy((current) =>
          current ? { ...current, step: Math.min(STEPS.length - 1, current.step + 1) } : current
        );
      }, 1800);

      try {
        let nextDeck;
        if (mode === 'ai') {
          try {
            nextDeck = await generateWithAI({ ...form, ...profile });
          } catch (error) {
            pushToast({
              kind: 'warning',
              title: 'AI could not finish — draft created instead',
              message: `${error.message} You can edit this draft and try AI again from any slide.`,
              duration: 10000,
            });
            nextDeck = generateOfflineDeck({ ...form, ...profile });
          }
        } else {
          await new Promise((resolve) => window.setTimeout(resolve, 550));
          nextDeck = generateOfflineDeck({ ...form, ...profile });
        }

        await bridge.lessons.save(nextDeck);
        setDeck(nextDeck);
        setView('editor');
        setSaveState('saved');
        setLessons((current) => {
          const summary = summaryFromDeck(nextDeck, { updatedAt: new Date().toISOString() });
          return [summary, ...current.filter((item) => item.id !== nextDeck.id)].sort((a, b) =>
            String(b.updatedAt).localeCompare(String(a.updatedAt))
          );
        });
        pushToast({
          kind: 'success',
          title: nextDeck.source === 'ai' ? 'AI deck ready' : 'Editable draft ready',
          message: `${nextDeck.slides.length} slides · ${nextDeck.subjectLabel} · Grade ${nextDeck.gradeLevel}`,
        });
      } catch (error) {
        pushToast({
          kind: 'error',
          title: 'Could not create the presentation',
          message: error.message,
          duration: 9000,
        });
      } finally {
        window.clearInterval(timer);
        setBusy(null);
      }
    },
    [bridge, pushToast, settings]
  );

  const openLesson = useCallback(
    async (id) => {
      try {
        const full = await bridge.lessons.get(id);
        setDeck(full);
        setView('editor');
        setSaveState('saved');
      } catch (error) {
        pushToast({ kind: 'error', title: 'Could not open lesson', message: error.message });
      }
    },
    [bridge, pushToast]
  );

  const saveNow = useCallback(async () => {
    const current = deckRef.current;
    if (!current) return;
    setSaveState('saving');
    try {
      const saved = await bridge.lessons.save(current);
      setSaveState('saved');
      setLessons((items) => {
        const summary = summaryFromDeck(current, saved);
        return [summary, ...items.filter((item) => item.id !== current.id)].sort((a, b) =>
          String(b.updatedAt).localeCompare(String(a.updatedAt))
        );
      });
      pushToast({ kind: 'success', title: 'Lesson saved', message: 'Stored in your local lesson folder.' });
    } catch (error) {
      setSaveState('error');
      pushToast({ kind: 'error', title: 'Could not save lesson', message: error.message });
    }
  }, [bridge, pushToast]);

  const deleteLesson = useCallback(
    async (id) => {
      try {
        await bridge.lessons.remove(id);
        await refreshLessons();
        if (deckRef.current?.id === id) {
          setDeck(null);
          if (view === 'editor') setView('lessons');
        }
        pushToast({ kind: 'success', title: 'Lesson deleted' });
      } catch (error) {
        pushToast({ kind: 'error', title: 'Could not delete lesson', message: error.message });
      }
    },
    [bridge, pushToast, refreshLessons, view]
  );

  const duplicateLesson = useCallback(
    async (id) => {
      try {
        const copy = await bridge.lessons.duplicate(id);
        await refreshLessons();
        pushToast({ kind: 'success', title: 'Lesson duplicated', message: copy?.title });
      } catch (error) {
        pushToast({ kind: 'error', title: 'Could not duplicate lesson', message: error.message });
      }
    },
    [bridge, pushToast, refreshLessons]
  );

  const importLesson = useCallback(async () => {
    try {
      const result = await bridge.lessons.importFile();
      if (!result?.canceled) {
        await refreshLessons();
        if (result.deck?.id) {
          setDeck(result.deck);
          setView('editor');
          pushToast({ kind: 'success', title: 'Lesson imported' });
        }
      }
    } catch (error) {
      pushToast({ kind: 'error', title: 'Could not import lesson', message: error.message });
    }
  }, [bridge, pushToast, refreshLessons]);

  const runExport = useCallback(
    async (targetDeck, kind) => {
      if (!targetDeck) return;
      setExporting(kind);
      try {
        const result = await bridge.exportDeck[kind]({
          deck: targetDeck,
          theme: getTheme(targetDeck.themeId),
        });
        if (!result?.canceled) {
          pushToast({
            kind: 'success',
            title: kind === 'pptx' ? 'PowerPoint exported' : 'PDF exported',
            message: result.path,
            duration: 9000,
            actions: [
              {
                label: 'Show in folder',
                run: () => bridge.app.showItemInFolder(result.path),
              },
            ],
          });
        }
      } catch (error) {
        pushToast({
          kind: 'error',
          title: `Could not export ${kind.toUpperCase()}`,
          message: error.message,
          duration: 9000,
        });
      } finally {
        setExporting(null);
      }
    },
    [bridge, pushToast]
  );

  const exportLessonFromLibrary = useCallback(
    async (id) => {
      try {
        const full = await bridge.lessons.get(id);
        await runExport(full, 'pptx');
      } catch (error) {
        pushToast({ kind: 'error', title: 'Could not export lesson', message: error.message });
      }
    },
    [bridge, pushToast, runExport]
  );

  const exportJson = useCallback(async () => {
    if (!deckRef.current) return;
    try {
      const result = await bridge.lessons.exportJson(deckRef.current);
      if (!result?.canceled) {
        pushToast({
          kind: 'success',
          title: 'Lesson file exported',
          message: result.path,
          actions: [
            { label: 'Show in folder', run: () => bridge.app.showItemInFolder(result.path) },
          ],
        });
      }
    } catch (error) {
      pushToast({ kind: 'error', title: 'Could not export lesson file', message: error.message });
    }
  }, [bridge, pushToast]);

  const rewriteSlide = useCallback(
    async (slideId, mode) => {
      const current = deckRef.current;
      const slide = current?.slides?.find((item) => item.id === slideId);
      if (!slide || !current) return;
      setRewritingId(slideId);
      try {
        const rewritten = await rewriteSlideWithAI({ deck: current, slide, mode });
        setDeck((value) =>
          value
            ? {
                ...value,
                slides: value.slides.map((item) => (item.id === slideId ? rewritten : item)),
              }
            : value
        );
        pushToast({ kind: 'success', title: 'Slide updated', message: 'The rest of your deck is unchanged.' });
      } catch (error) {
        pushToast({ kind: 'error', title: 'AI rewrite failed', message: error.message, duration: 9000 });
      } finally {
        setRewritingId(null);
      }
    },
    [pushToast]
  );

  const saveSettings = useCallback(
    async (patch) => {
      try {
        const updated = await bridge.settings.save(patch);
        setSettings(updated);
        pushToast({ kind: 'success', title: 'Settings saved' });
        return updated;
      } catch (error) {
        pushToast({ kind: 'error', title: 'Could not save settings', message: error.message });
        return null;
      }
    },
    [bridge, pushToast]
  );

  useEffect(() => {
    if (!bridge.onMenu) return undefined;
    return bridge.onMenu((action) => {
      if (action === 'new' || action === 'nav-create') setView('create');
      else if (action === 'nav-lessons') setView('lessons');
      else if (action === 'nav-settings') setView('settings');
      else if (action === 'save') saveNow();
      else if (action === 'present' && deckRef.current) setPresenting(true);
      else if (action === 'export-pptx' && deckRef.current) runExport(deckRef.current, 'pptx');
      else if (action === 'export-pdf' && deckRef.current) runExport(deckRef.current, 'pdf');
      else if (action === 'about') setAboutOpen(true);
    });
  }, [bridge, saveNow, runExport]);

  if (!ready) {
    return (
      <div className="loading-screen">
        <div className="loading-inner">
          <BrandMark />
          <div className="spinner" />
          <p>Opening your lesson desk…</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="loading-screen">
        <div className="loading-inner">
          <BrandMark />
          <p>TeachSlides could not start.</p>
          <p style={{ maxWidth: 460, textAlign: 'center', color: '#d7b7a9' }}>{loadError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <Sidebar
        view={view}
        onNavigate={(next) => setView(next)}
        lessonCount={lessons.length}
        version={appInfo?.version}
      />

      <div className={`workspace ${view === 'editor' ? 'editor-mode' : ''}`}>
        {view === 'create' ? (
          <CreateView
            settings={settings}
            onGenerate={handleGenerate}
            onOpenSettings={() => setView('settings')}
          />
        ) : null}

        {view === 'lessons' ? (
          <LessonsView
            lessons={lessons}
            onOpen={openLesson}
            onNew={() => setView('create')}
            onImport={importLesson}
            onDelete={deleteLesson}
            onDuplicate={duplicateLesson}
            onExportLesson={exportLessonFromLibrary}
          />
        ) : null}

        {view === 'settings' ? (
          <SettingsView
            settings={settings}
            appInfo={appInfo}
            onSave={saveSettings}
            onOpenExternal={(url) => bridge.app.openExternal(url)}
            onOpenDataFolder={() => bridge.app.openDataFolder()}
          />
        ) : null}

        {view === 'editor' && deck ? (
          <EditorView
            deck={deck}
            settings={settings}
            saveState={saveState}
            onUpdateDeck={setDeck}
            onSave={saveNow}
            onBack={() => setView('lessons')}
            onPresent={() => setPresenting(true)}
            onExport={(kind) => runExport(deck, kind)}
            onExportJson={exportJson}
            onRewrite={rewriteSlide}
            rewritingId={rewritingId}
            exporting={exporting}
          />
        ) : null}
      </div>

      {busy ? <GeneratingOverlay mode={busy.mode} step={busy.step} /> : null}

      {presenting && deck ? (
        <Presenter deck={deck} theme={getTheme(deck.themeId)} onClose={() => setPresenting(false)} />
      ) : null}

      <Toasts toasts={toasts} onDismiss={dismissToast} />

      {aboutOpen ? (
        <AboutDialog
          appInfo={appInfo}
          onClose={() => setAboutOpen(false)}
          onOpenExternal={(url) => bridge.app.openExternal(url)}
        />
      ) : null}
    </div>
  );
}
