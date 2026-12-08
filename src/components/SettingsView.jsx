import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  ExternalLink,
  FolderOpen,
  KeyRound,
  Loader2,
  Palette,
  PlugZap,
  Save,
  ShieldCheck,
  Sparkles,
  UserRound,
  Info,
  GitBranch,
} from 'lucide-react';
import { LANGUAGES, GRADE_LEVELS } from '../lib/curriculum.js';
import { PROVIDERS, providerById } from '../lib/providers.js';
import { THEMES } from '../lib/themes.js';

function toForm(settings) {
  return {
    provider: settings?.provider || 'openai',
    baseUrl: settings?.baseUrl || '',
    model: settings?.model || '',
    teacherName: settings?.teacherName || '',
    schoolName: settings?.schoolName || '',
    region: settings?.region || '',
    defaultTheme: settings?.defaultTheme || 'sampaguita',
    defaultLanguage: settings?.defaultLanguage || 'bilingual',
    defaultSlideCount: settings?.defaultSlideCount || 12,
    apiKey: '',
  };
}

export default function SettingsView({ settings, appInfo, onSave, onOpenExternal, onOpenDataFolder }) {
  const [form, setForm] = useState(() => toForm(settings));
  const [baseline, setBaseline] = useState(() => toForm(settings));
  const [showKey, setShowKey] = useState(false);
  const [removeKey, setRemoveKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    const next = toForm(settings);
    setForm(next);
    setBaseline(next);
    setRemoveKey(false);
    setShowKey(false);
  }, [settings]);

  const provider = providerById(form.provider);

  const dirty = useMemo(() => {
    const comparable = { ...form, apiKey: '' };
    const base = { ...baseline, apiKey: '' };
    return JSON.stringify(comparable) !== JSON.stringify(base) || Boolean(form.apiKey) || removeKey;
  }, [form, baseline, removeKey]);

  const change = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setTestResult(null);
  };

  const changeProvider = (id) => {
    const next = providerById(id);
    setForm((current) => ({
      ...current,
      provider: id,
      baseUrl: next.baseUrl || current.baseUrl,
      model: next.model || current.model,
    }));
    setTestResult(null);
  };

  const test = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const result = await window.teach.ai.test({
        baseUrl: form.baseUrl,
        model: form.model,
        apiKey: form.apiKey.trim() || undefined,
      });
      setTestResult(
        result.ok
          ? {
              kind: 'ok',
              text: `Connected to ${result.model} in ${(result.latencyMs / 1000).toFixed(1)}s — reply: “${result.reply}”`,
            }
          : { kind: 'err', text: result.error }
      );
    } catch (error) {
      setTestResult({ kind: 'err', text: error.message });
    } finally {
      setTesting(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const patch = {
        provider: form.provider,
        baseUrl: form.baseUrl.trim(),
        model: form.model.trim(),
        teacherName: form.teacherName.trim(),
        schoolName: form.schoolName.trim(),
        region: form.region.trim(),
        defaultTheme: form.defaultTheme,
        defaultLanguage: form.defaultLanguage,
        defaultSlideCount: Number(form.defaultSlideCount),
      };
      if (removeKey) patch.apiKey = '';
      else if (form.apiKey.trim()) patch.apiKey = form.apiKey.trim();

      const updated = await onSave(patch);
      if (updated) {
        setForm(toForm(updated));
        setBaseline(toForm(updated));
        setRemoveKey(false);
        setShowKey(false);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="view settings-layout">
      <div className="view-header">
        <div>
          <span className="eyebrow">
            <Sparkles size={12} /> Setup
          </span>
          <h1>Settings</h1>
          <p className="page-sub">
            Connect an AI provider, add your teacher details for slide footers, and choose the defaults
            for new decks.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={save} disabled={saving || !dirty}>
          {saving ? <Loader2 size={16} className="spin" /> : <Save />}
          {dirty ? 'Save changes' : 'Saved'}
        </button>
      </div>

      <section className="settings-section">
        <div className="settings-section-head">
          <h2>
            <PlugZap /> AI provider
          </h2>
          <p>
            Use your own API key from any OpenAI-compatible provider. The key is encrypted with Windows
            credential protection and stays on this computer.
          </p>
        </div>

        <div className="settings-grid">
          <div className="field">
            <label htmlFor="provider">Provider</label>
            <select
              id="provider"
              className="select"
              value={form.provider}
              onChange={(event) => changeProvider(event.target.value)}
            >
              {PROVIDERS.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <div className="field-hint">{provider.note}</div>
          </div>

          <div className="field">
            <label htmlFor="model">Model</label>
            <input
              id="model"
              className="input"
              value={form.model}
              onChange={(event) => change('model', event.target.value)}
              placeholder="e.g. gpt-4o-mini"
            />
            <div className="field-hint">Use the exact model ID from your provider.</div>
          </div>

          <div className="field span-2">
            <label htmlFor="baseUrl">Base URL</label>
            <input
              id="baseUrl"
              className="input"
              value={form.baseUrl}
              onChange={(event) => change('baseUrl', event.target.value)}
              placeholder="https://api.openai.com/v1"
              spellCheck={false}
            />
          </div>

          <div className="field span-2">
            <label htmlFor="apiKey">API key</label>
            <div className="key-row">
              <input
                id="apiKey"
                className="input"
                type={showKey ? 'text' : 'password'}
                value={form.apiKey}
                onChange={(event) => {
                  change('apiKey', event.target.value);
                  if (event.target.value) setRemoveKey(false);
                }}
                placeholder={
                  settings?.hasApiKey
                    ? `Saved key ${settings.maskedKey} — leave blank to keep it`
                    : provider.keyOptional
                      ? 'Optional for local servers'
                      : 'Paste your API key'
                }
                spellCheck={false}
                autoComplete="off"
              />
              <button
                type="button"
                className="btn btn-icon"
                onClick={() => setShowKey((value) => !value)}
                title={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? <EyeOff /> : <Eye />}
              </button>
              {settings?.hasApiKey || removeKey ? (
                <button
                  type="button"
                  className={`btn btn-sm ${removeKey ? 'btn-danger' : 'btn-ghost'}`}
                  onClick={() => setRemoveKey((value) => !value)}
                  title={removeKey ? 'Keep the saved key' : 'Remove the saved key'}
                >
                  <KeyRound /> {removeKey ? 'Undo remove' : 'Remove'}
                </button>
              ) : null}
            </div>
            <div className="field-hint">
              {removeKey
                ? 'The saved key will be deleted when you save.'
                : 'You can paste a key from OpenAI, OpenRouter, Gemini, Groq, or a local server.'}
            </div>
          </div>
        </div>

        <div className="divider" />

        <div className="row" style={{ flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={test} disabled={testing || !form.baseUrl || !form.model}>
            {testing ? <Loader2 size={14} className="spin" /> : <PlugZap />}
            Test connection
          </button>
          {provider.keyUrl ? (
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => onOpenExternal(provider.keyUrl)}
            >
              <ExternalLink /> Get a {provider.name} key
            </button>
          ) : null}
        </div>

        {testResult ? (
          <div className={`status-line ${testResult.kind}`}>
            <span className="status-dot" />
            <span>{testResult.text}</span>
          </div>
        ) : (
          <div className="status-line">
            <span className="status-dot" style={{ background: '#b9c8c0' }} />
            <span>
              {settings?.hasApiKey
                ? `A key is saved (${settings.maskedKey}). Test it any time.`
                : 'No key saved yet. Offline drafts still work without one.'}
            </span>
          </div>
        )}
      </section>

      <section className="settings-section">
        <div className="settings-section-head">
          <h2>
            <UserRound /> Teacher profile
          </h2>
          <p>These details appear on slide footers and title slides for new decks. Existing decks keep the details they were created with.</p>
        </div>
        <div className="settings-grid">
          <div className="field">
            <label htmlFor="teacherName">Teacher name</label>
            <input
              id="teacherName"
              className="input"
              value={form.teacherName}
              onChange={(event) => change('teacherName', event.target.value)}
              placeholder="e.g. Juan Dela Cruz"
            />
          </div>
          <div className="field">
            <label htmlFor="schoolName">School</label>
            <input
              id="schoolName"
              className="input"
              value={form.schoolName}
              onChange={(event) => change('schoolName', event.target.value)}
              placeholder="e.g. Mabini National High School"
            />
          </div>
          <div className="field span-2">
            <label htmlFor="region">Region or division (optional)</label>
            <input
              id="region"
              className="input"
              value={form.region}
              onChange={(event) => change('region', event.target.value)}
              placeholder="e.g. Region IV-A CALABARZON · Division of Batangas"
            />
          </div>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-head">
          <h2>
            <Palette /> Defaults for new decks
          </h2>
          <p>You can still change these on each new presentation.</p>
        </div>
        <div className="settings-grid">
          <div className="field">
            <label htmlFor="defaultTheme">Theme</label>
            <select
              id="defaultTheme"
              className="select"
              value={form.defaultTheme}
              onChange={(event) => change('defaultTheme', event.target.value)}
            >
              {THEMES.map((theme) => (
                <option value={theme.id} key={theme.id}>
                  {theme.name} — {theme.tagline}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="defaultLanguage">Language</label>
            <select
              id="defaultLanguage"
              className="select"
              value={form.defaultLanguage}
              onChange={(event) => change('defaultLanguage', event.target.value)}
            >
              {LANGUAGES.map((language) => (
                <option value={language.id} key={language.id}>
                  {language.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="defaultSlideCount">Slide count</label>
            <select
              id="defaultSlideCount"
              className="select"
              value={form.defaultSlideCount}
              onChange={(event) => change('defaultSlideCount', Number(event.target.value))}
            >
              {Array.from({ length: 13 }, (_, index) => index + 8).map((count) => (
                <option value={count} key={count}>
                  {count} slides
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-head">
          <h2>
            <FolderOpen /> Data & privacy
          </h2>
          <p>
            Lessons are stored as readable JSON files in your Windows profile. Nothing is uploaded to a
            TeachSlides server because there isn’t one.
          </p>
        </div>
        <div className="data-path" title={settings?.dataDir || appInfo?.dataDir || ''}>
          {settings?.dataDir || appInfo?.dataDir || '—'}
        </div>
        <div className="settings-links">
          <button type="button" onClick={onOpenDataFolder}>
            <FolderOpen size={13} /> Open data folder
          </button>
          <button
            type="button"
            onClick={() => onOpenExternal('https://github.com/fsocietyshinjuu/teachslides-ph#privacy')}
          >
            <ShieldCheck size={13} /> How your data is handled
          </button>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-head">
          <h2>
            <Info /> About
          </h2>
          <p>
            TeachSlides PH v{appInfo?.version || '1.0.0'} · Electron {appInfo?.electron || ''} · MIT
            License
          </p>
        </div>
        <div className="settings-links">
          <button
            type="button"
            onClick={() => onOpenExternal('https://github.com/fsocietyshinjuu/teachslides-ph')}
          >
            <GitBranch size={13} /> GitHub repository
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenExternal('https://github.com/fsocietyshinjuu/teachslides-ph/releases')
            }
          >
            <ExternalLink size={13} /> Latest release
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenExternal('https://github.com/fsocietyshinjuu/teachslides-ph/issues')
            }
          >
            <Info size={13} /> Report an issue
          </button>
        </div>
      </section>

      <div className="settings-actions">
        <button type="button" className="btn btn-primary" onClick={save} disabled={saving || !dirty}>
          {saving ? <Loader2 size={16} className="spin" /> : <Check />}
          {dirty ? 'Save changes' : 'All changes saved'}
        </button>
      </div>
    </div>
  );
}
