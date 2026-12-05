import { useLocation } from 'react-router-dom';
import { useId, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Maximize2, Play } from 'lucide-react';
import { LabShell, type LabContext } from '../../components/lab/LabShell';
import { SessionBar } from '../../components/audio/SessionBar';
import { TranscriptPanel } from '../../components/audio/TranscriptPanel';
import { LanguagePicker } from '../../components/audio/LanguagePicker';
import { ErrorNotice } from '../../components/common/ErrorNotice';
import { Notice } from '../../components/common/ui';
import { Term } from '../../components/common/Term';
import { useRealtimeSession, type TranscriptEntry } from '../../hooks/useRealtimeSession';
import { useConfirmRun } from '../../hooks/useConfirmRun';
import { useSettings } from '../../contexts/SettingsContext';
import { languageLabel } from '../../config/languages';
import { QUICK_VOICES, type TranslateOptions } from '../../services/liveSetup';
import { FORMALITY_LABEL, TRANSLATE_PRESETS, buildTranslateInstruction, parseGlossary, type Formality } from '../../data/translatePresets';
import { TRANSLATE_EXAMPLE_TRANSCRIPT } from '../../data/exampleTranscripts';

function ClassroomCaptions({ entries, example }: { entries: TranscriptEntry[]; example: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const lastAi = [...entries].reverse().find((e) => e.role === 'ai' && e.text.trim());
  const lastUser = [...entries].reverse().find((e) => e.role === 'user' && e.text.trim());
  return (
    <div ref={ref} className={`relative flex min-h-[260px] flex-col justify-end rounded-card bg-ink p-6 text-white ${example ? 'outline-dashed outline-4 outline-gold' : ''}`}>
      <button
        type="button"
        className="absolute right-3 top-3 rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/20"
        onClick={() => (document.fullscreenElement ? void document.exitFullscreen() : void ref.current?.requestFullscreen?.())}
      >
        <Maximize2 aria-hidden className="mr-1 inline h-4 w-4" /> 화면 전체
      </button>
      {example && <p className="mb-2 text-sm text-gold">예시 자막 — 실제 AI 실행 결과가 아닙니다.</p>}
      <p className="text-lg text-white/70" lang={lastUser?.languageCode}>
        {lastUser?.text ?? ''}
      </p>
      <p className="mt-2 text-3xl font-bold leading-snug sm:text-4xl" lang={lastAi?.languageCode} aria-live="polite">
        {lastAi?.text ?? '번역 자막이 여기에 크게 표시됩니다.'}
      </p>
    </div>
  );
}

function TranslateLab({ ctx }: { ctx: LabContext }) {
  const id = useId();
  const { limits } = useSettings();
  const loc = useLocation();
  const presetFromState = (loc.state as { translatePresetId?: string } | null)?.translatePresetId;
  const [presetId, setPresetId] = useState(TRANSLATE_PRESETS.find((p) => p.id === presetFromState)?.id ?? TRANSLATE_PRESETS[0].id);
  const preset = TRANSLATE_PRESETS.find((p) => p.id === presetId) ?? TRANSLATE_PRESETS[0];
  const [langA, setLangA] = useState(preset.langA);
  const [langB, setLangB] = useState(preset.langB);
  const [targetSide, setTargetSide] = useState<'A' | 'B'>(preset.initialTarget);
  const [formality, setFormality] = useState<Formality>(preset.formality);
  const [audience, setAudience] = useState(preset.audience);
  const [glossaryText, setGlossaryText] = useState('수요 곡선 = demand curve\n기회비용 = opportunity cost');
  const [keep, setKeep] = useState('');
  const [echo, setEcho] = useState(preset.echo);
  const [voice, setVoice] = useState<string>('Kore');
  const [classroom, setClassroom] = useState(preset.classroom);
  const [example, setExample] = useState<TranscriptEntry[] | null>(null);
  const rt = useRealtimeSession('translate');
  const { confirm, dialog } = useConfirmRun('translate');
  const busy = rt.status === 'live' || rt.status === 'connecting' || rt.status === 'token';
  const target = targetSide === 'A' ? langA : langB;
  const glossary = useMemo(() => parseGlossary(glossaryText), [glossaryText]);
  const instruction = useMemo(() => buildTranslateInstruction({ formality, audience, glossary, keepUntranslated: keep }), [formality, audience, glossary, keep]);

  const applyPreset = (pid: string) => {
    const p = TRANSLATE_PRESETS.find((x) => x.id === pid);
    if (!p) return;
    setPresetId(p.id);
    setLangA(p.langA);
    setLangB(p.langB);
    setTargetSide(p.initialTarget);
    setFormality(p.formality);
    setAudience(p.audience);
    setEcho(p.echo);
    setClassroom(p.classroom);
  };

  const startWith = async (targetCode: string, askConfirm = true) => {
    if (ctx.mode === 'example') {
      setExample(TRANSLATE_EXAMPLE_TRANSCRIPT.map((e) => ({ ...e, at: new Date() })));
      return;
    }
    if (!ctx.apiKey) return;
    if (askConfirm) {
      const ok = await confirm({
        action: `${languageLabel(targetCode)}(으)로 실시간 통역 시작`,
        details: [
          '마이크 음성이 Google로 실시간 전송됩니다.',
          `기본 ${Math.min(limits.defaultSessionSec, limits.maxSessionSec)}초 후 자동 종료(60초씩 연장 가능)`,
          '유료 티어 기준 약 $0.037/분',
          `AI 목소리: 프리셋 "${voice}"(화자 목소리 복제 사용 안 함)`,
        ],
      });
      if (!ok) return;
    }
    const options: TranslateOptions = { lab: 'translate', targetLanguageCode: targetCode, echoTargetLanguage: echo, voiceName: voice, systemInstruction: instruction };
    await rt.start(ctx.apiKey, options);
  };

  /** 방향 전환 = 현재 세션 종료 후 반대 방향으로 새 세션 (공식: 양방향 미지원) */
  const switchDirection = async () => {
    const next = targetSide === 'A' ? 'B' : 'A';
    const wasLive = rt.status === 'live';
    if (wasLive) rt.stop('user');
    setTargetSide(next);
    if (wasLive) await startWith(next === 'A' ? langA : langB, true);
  };

  const entries = ctx.mode === 'example' ? (example ?? []) : rt.transcripts;

  return (
    <div className="space-y-6">
      <section aria-labelledby={`${id}-mode`}>
        <h2 id={`${id}-mode`} className="text-xl">
          1. 수업 상황 고르기
        </h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          {TRANSLATE_PRESETS.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                disabled={busy}
                aria-pressed={presetId === p.id}
                onClick={() => applyPreset(p.id)}
                className={`h-full w-full rounded-lg border p-3 text-left ${presetId === p.id ? 'border-translate-ink bg-translate-soft' : 'border-line bg-card hover:bg-bg'}`}
              >
                <span className="block font-semibold">{p.name}</span>
                <span className="block text-sm text-muted">{p.summary}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">도움말: {preset.tip}</p>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <section aria-labelledby={`${id}-cfg`} className="space-y-4">
          <h2 id={`${id}-cfg`} className="text-xl">
            2. 언어와 번역 방식
          </h2>
          <fieldset disabled={busy} className="space-y-4">
            <legend className="sr-only">통역 설정</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <LanguagePicker label="언어 A" value={langA} onChange={setLangA} disabled={busy} />
              <LanguagePicker label="언어 B" value={langB} onChange={setLangB} disabled={busy} />
            </div>
          </fieldset>
          <div className="card flex flex-wrap items-center gap-3 p-4" aria-live="polite">
            <p>
              지금 방향: <strong>모든 말 → {languageLabel(target)}</strong>
              <span className="block text-sm text-muted">원본 언어는 자동 감지됩니다. 한 세션은 한 방향만 번역합니다.</span>
            </p>
            <button type="button" className="btn-secondary ml-auto" onClick={() => void switchDirection()} disabled={rt.status === 'token' || rt.status === 'connecting'}>
              <ArrowLeftRight aria-hidden className="h-4 w-4" /> 방향 전환 → {languageLabel(targetSide === 'A' ? langB : langA)}
            </button>
          </div>
          <fieldset disabled={busy} className="space-y-4">
            <legend className="sr-only">번역 안내</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor={`${id}-form`}>
                  말투(격식)
                </label>
                <select id={`${id}-form`} className="input" value={formality} onChange={(e) => setFormality(e.target.value as Formality)}>
                  {Object.entries(FORMALITY_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor={`${id}-voice`}>
                  번역 음성(프리셋)
                </label>
                <select id={`${id}-voice`} className="input" value={voice} onChange={(e) => setVoice(e.target.value)}>
                  {QUICK_VOICES.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="label" htmlFor={`${id}-aud`}>
                청중
              </label>
              <input id={`${id}-aud`} className="input" maxLength={200} value={audience} onChange={(e) => setAudience(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor={`${id}-glo`}>
                <Term explain="자주 나오는 전공 용어를 '원어 = 번역어' 형식으로 한 줄에 하나씩 적으면, AI가 그 번역을 일관되게 사용하도록 안내합니다.">용어집</Term> (한 줄에 "원어 = 번역어")
              </label>
              <textarea id={`${id}-glo`} className="input min-h-[90px] font-mono text-sm" value={glossaryText} maxLength={3000} onChange={(e) => setGlossaryText(e.target.value)} />
              <p className="mt-1 text-sm text-muted">인식된 용어 {glossary.length}개</p>
            </div>
            <div>
              <label className="label" htmlFor={`${id}-keep`}>
                번역하지 않을 이름(쉼표로 구분)
              </label>
              <input id={`${id}-keep`} className="input" value={keep} maxLength={500} onChange={(e) => setKeep(e.target.value)} placeholder="예: Python, LMS, OO대학교" />
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-5 w-5" checked={echo} onChange={(e) => setEcho(e.target.checked)} />
              <Term explain="말하는 사람이 이미 목표 언어로 말하면, 켜기: 그대로 따라 말함 / 끄기: 조용히 있음(기본).">목표 언어 반복(echo)</Term>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-5 w-5" checked={classroom} onChange={(e) => setClassroom(e.target.checked)} disabled={false} />
              강의실 큰 자막 보기
            </label>
          </fieldset>
          <details className="card p-4">
            <summary className="cursor-pointer font-semibold">AI에게 전달되는 번역 안내문 미리보기</summary>
            <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-bg p-3 text-sm" data-testid="translate-instruction">
              {instruction || '(안내 없음 — 기본 번역)'}
            </pre>
            <p className="mt-2 text-sm text-muted">번역 안내는 세션 시작 때만 정할 수 있습니다. 통역 외의 일(질문 답변 등)은 시키지 않습니다.</p>
          </details>
        </section>

        <section aria-labelledby={`${id}-run`} className="space-y-4">
          <h2 id={`${id}-run`} className="text-xl">
            3. 통역하기
          </h2>
          <Notice tone="info">
            이 실험실은 말(마이크)만 입력합니다. 글자 입력은 공식적으로 지원하지 않습니다. 이어폰을 쓰면 번역 음성이 다시 마이크로 들어가는 것을 막을 수 있습니다.
          </Notice>
          {!busy && (
            <button type="button" className="btn-primary" onClick={() => void startWith(target)}>
              <Play aria-hidden className="h-4 w-4" /> {ctx.mode === 'example' ? '예시 통역 기록 보기' : `통역 시작 (→ ${languageLabel(target)})`}
            </button>
          )}
          {ctx.mode === 'real' && (
            <SessionBar
              status={rt.status}
              remaining={rt.remaining}
              level={rt.level}
              aiSpeaking={rt.aiSpeaking}
              muted={rt.muted}
              canExtend={rt.canExtend}
              onStop={() => rt.stop('user')}
              onExtend={() => rt.extend(60)}
              onMute={rt.setMuted}
              onVolume={rt.setVolume}
            />
          )}
          {rt.error && <ErrorNotice error={rt.error} />}
          {rt.notice && <Notice tone="warn">{rt.notice}</Notice>}
          {classroom && <ClassroomCaptions entries={entries} example={ctx.mode === 'example'} />}
          <TranscriptPanel
            entries={entries}
            labels={{ user: '원문', ai: '번역' }}
            title={ctx.mode === 'example' ? '예시 통역 기록(가상)' : '원문·번역 자막'}
            onClear={ctx.mode === 'example' ? () => setExample(null) : rt.clearTranscripts}
            example={ctx.mode === 'example'}
            emptyText="통역이 시작되면 원문과 번역 자막이 여기에 표시됩니다."
          />
        </section>
      </div>
      {dialog}
    </div>
  );
}

export default function TranslateLabPage() {
  return <LabShell lab="translate">{(ctx) => <TranslateLab key={ctx.mode} ctx={ctx} />}</LabShell>;
}
