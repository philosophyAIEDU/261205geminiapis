import { useLocation } from 'react-router-dom';
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { Camera, MonitorUp, Play, Send, VideoOff } from 'lucide-react';
import { LabShell, type LabContext } from '../../components/lab/LabShell';
import { SessionBar } from '../../components/audio/SessionBar';
import { TranscriptPanel } from '../../components/audio/TranscriptPanel';
import { ErrorNotice } from '../../components/common/ErrorNotice';
import { Notice } from '../../components/common/ui';
import { Term } from '../../components/common/Term';
import { useRealtimeSession, type TranscriptEntry } from '../../hooks/useRealtimeSession';
import { useConfirmRun } from '../../hooks/useConfirmRun';
import { useSettings } from '../../contexts/SettingsContext';
import { QUICK_VOICES, THINKING_LEVELS, type LiveOptions, type ThinkingLevel } from '../../services/liveSetup';
import { DIFFICULTY_LABEL, POLICY_LABEL, TUTOR_PRESETS, buildSystemInstruction, defaultSettings, type AnswerPolicy, type Difficulty, type TutorSettings } from '../../data/tutorPresets';
import { LIVE_EXAMPLE_TRANSCRIPT } from '../../data/exampleTranscripts';

const THINKING_LABEL: Record<ThinkingLevel, string> = {
  MINIMAL: '기본(가장 빠름)',
  LOW: '낮음',
  MEDIUM: '중간',
  HIGH: '높음(가장 신중, 느림)',
};

function VideoPreview({ stream }: { stream: MediaStream }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream;
  }, [stream]);
  return <video ref={ref} autoPlay muted playsInline className="aspect-video w-full rounded-lg bg-ink object-contain" aria-label="AI에게 보내는 영상 미리보기(초당 1장 전송)" />;
}

function LiveLab({ ctx }: { ctx: LabContext }) {
  const id = useId();
  const { limits } = useSettings();
  const loc = useLocation();
  const presetFromState = (loc.state as { tutorPresetId?: string } | null)?.tutorPresetId;
  const [s, setS] = useState<TutorSettings>(() => defaultSettings(TUTOR_PRESETS.some((p) => p.id === presetFromState) ? presetFromState! : 'socratic'));
  const [voice, setVoice] = useState<string>('Fola');
  const [thinking, setThinking] = useState<ThinkingLevel>('MINIMAL');
  const [proactive, setProactive] = useState(false);
  const [inT, setInT] = useState(true);
  const [outT, setOutT] = useState(true);
  const [text, setText] = useState('');
  const [example, setExample] = useState<TranscriptEntry[] | null>(null);
  const rt = useRealtimeSession('live');
  const { confirm, dialog } = useConfirmRun('live');
  const instruction = useMemo(() => buildSystemInstruction(s), [s]);
  const preset = TUTOR_PRESETS.find((p) => p.id === s.presetId) ?? TUTOR_PRESETS[0];
  const busy = rt.status === 'live' || rt.status === 'connecting' || rt.status === 'token';

  const start = async () => {
    if (ctx.mode === 'example') {
      setExample(LIVE_EXAMPLE_TRANSCRIPT.map((e) => ({ ...e, at: new Date() })));
      return;
    }
    if (!ctx.apiKey) return;
    const ok = await confirm({
      action: `"${preset.name}"와 음성 대화 시작`,
      details: [
        `마이크 음성이 Google로 실시간 전송됩니다.`,
        `기본 ${Math.min(limits.defaultSessionSec, limits.maxSessionSec)}초 후 자동 종료(60초씩 연장 가능, 영상 사용 시 공식 상한 2분)`,
        '유료 티어 기준 음성 입력 약 $0.005/분 + AI 음성 약 $0.018/분',
      ],
    });
    if (!ok) return;
    const options: LiveOptions = { lab: 'live', systemInstruction: instruction, voiceName: voice, thinkingLevel: thinking, proactiveVideo: proactive, inputTranscription: inT, outputTranscription: outT };
    await rt.start(ctx.apiKey, options);
  };

  const onSend = (e: FormEvent) => {
    e.preventDefault();
    if (rt.sendText(text)) setText('');
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section aria-labelledby={`${id}-cfg`} className="space-y-5">
        <h2 id={`${id}-cfg`} className="text-xl">
          1. AI 선생님 설정
        </h2>
        {busy && <Notice tone="info">대화 중에는 설정을 바꿀 수 없습니다(설정은 대화 시작 때 한 번만 보냄). 종료 후 바꿔 주세요.</Notice>}
        <fieldset disabled={busy} className="space-y-5">
          <legend className="sr-only">AI 선생님 설정</legend>
          <div>
            <p className="label">역할 프리셋</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {TUTOR_PRESETS.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-pressed={s.presetId === p.id}
                    className={`h-full w-full rounded-lg border p-3 text-left ${s.presetId === p.id ? 'border-live-ink bg-live-soft' : 'border-line bg-card hover:bg-bg'}`}
                    onClick={() => setS({ ...defaultSettings(p.id), subject: s.subject, difficulty: s.difficulty })}
                  >
                    <span className="block font-semibold">{p.name}</span>
                    <span className="block text-sm text-muted">{p.summary}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor={`${id}-subj`}>
                과목·주제
              </label>
              <input id={`${id}-subj`} className="input" value={s.subject} maxLength={100} onChange={(e) => setS({ ...s, subject: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor={`${id}-lang`}>
                AI 응답 언어
              </label>
              <input id={`${id}-lang`} className="input" value={s.responseLanguage} maxLength={40} onChange={(e) => setS({ ...s, responseLanguage: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor={`${id}-diff`}>
                학생 수준
              </label>
              <select id={`${id}-diff`} className="input" value={s.difficulty} onChange={(e) => setS({ ...s, difficulty: e.target.value as Difficulty })}>
                {Object.entries(DIFFICULTY_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor={`${id}-pol`}>
                답변 방식
              </label>
              <select id={`${id}-pol`} className="input" value={s.answerPolicy} onChange={(e) => setS({ ...s, answerPolicy: e.target.value as AnswerPolicy })}>
                {Object.entries(POLICY_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor={`${id}-max`}>
                한 번에 최대 문장 수
              </label>
              <input id={`${id}-max`} type="number" min={1} max={10} className="input" value={s.maxSentences} onChange={(e) => setS({ ...s, maxSentences: Number(e.target.value) || 1 })} />
            </div>
            <div>
              <label className="label" htmlFor={`${id}-voice`}>
                AI 목소리(프리셋)
              </label>
              <select id={`${id}-voice`} className="input" value={voice} onChange={(e) => setVoice(e.target.value)}>
                {QUICK_VOICES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                    {v === 'Fola' ? ' (기본)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor={`${id}-extra`}>
              교수님 추가 규칙(선택, 한 줄에 하나)
            </label>
            <textarea id={`${id}-extra`} className="input min-h-[70px]" maxLength={2000} value={s.extraRules} onChange={(e) => setS({ ...s, extraRules: e.target.value })} placeholder="예: 3주차 교재 범위 안에서만 설명한다." />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor={`${id}-think`}>
                <Term explain="답하기 전에 얼마나 깊이 생각할지 정합니다. 높을수록 신중하지만 응답이 늦어집니다. 기본값은 가장 빠른 MINIMAL입니다.">사고 수준</Term>
              </label>
              <select id={`${id}-think`} className="input" value={thinking} onChange={(e) => setThinking(e.target.value as ThinkingLevel)}>
                {THINKING_LEVELS.map((t) => (
                  <option key={t} value={t}>
                    {THINKING_LABEL[t]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5" checked={inT} onChange={(e) => setInT(e.target.checked)} /> 내 말 자막 받기
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5" checked={outT} onChange={(e) => setOutT(e.target.checked)} /> AI 말 자막 받기
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5" checked={proactive} onChange={(e) => setProactive(e.target.checked)} />
                <Term explain="카메라·화면 공유 중 장면이 바뀌면 학생이 말하지 않아도 AI가 먼저 말을 걸 수 있습니다(공식 Proactive Video 기능).">Proactive Video</Term>
              </label>
            </div>
          </div>
        </fieldset>
        <details className="card p-4" open>
          <summary className="cursor-pointer font-semibold">AI에게 실제로 전달되는 지시문 미리보기</summary>
          <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-bg p-3 text-sm" data-testid="instruction-preview">
            {instruction}
          </pre>
          <p className="mt-2 text-sm text-muted">학생에게는 보이지 않고 AI만 읽는 안내문(시스템 지시문)입니다. 대화를 시작할 때 한 번만 보내며, 대화 중에는 바꿀 수 없습니다.</p>
        </details>
      </section>

      <section aria-labelledby={`${id}-talk`} className="space-y-4">
        <h2 id={`${id}-talk`} className="text-xl">
          2. 대화하기
        </h2>
        <p className="text-muted">
          체험 문장: <q className="font-medium text-ink">{preset.tryLine}</q>
        </p>
        {!busy && (
          <button type="button" className="btn-primary" onClick={() => void start()}>
            <Play aria-hidden className="h-4 w-4" /> {ctx.mode === 'example' ? '예시 대화 보기' : '대화 시작(마이크 사용)'}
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

        {rt.status === 'live' && (
          <div className="card space-y-3 p-4">
            <div className="flex flex-wrap gap-2">
              {!rt.video ? (
                <>
                  <button type="button" className="btn-secondary" onClick={() => void rt.startVideo('camera')}>
                    <Camera aria-hidden className="h-4 w-4" /> 카메라 켜기
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => void rt.startVideo('screen')}>
                    <MonitorUp aria-hidden className="h-4 w-4" /> 화면 공유
                  </button>
                </>
              ) : (
                <button type="button" className="btn-secondary" onClick={rt.stopVideo}>
                  <VideoOff aria-hidden className="h-4 w-4" /> {rt.video.kind === 'camera' ? '카메라 끄기' : '화면 공유 중지'}
                </button>
              )}
            </div>
            {rt.video && <VideoPreview stream={rt.video.stream} />}
            <p className="text-sm text-muted">영상은 초당 1장의 이미지로 전송됩니다. 영상을 켜면 공식 상한에 따라 세션이 최대 2분으로 제한됩니다.</p>
            <form onSubmit={onSend} className="flex gap-2">
              <label htmlFor={`${id}-txt`} className="sr-only">
                글로 보내기
              </label>
              <input id={`${id}-txt`} className="input flex-1" value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} placeholder="말 대신 글로 보내기" />
              <button type="submit" className="btn-secondary" disabled={!text.trim()}>
                <Send aria-hidden className="h-4 w-4" /> 보내기
              </button>
            </form>
          </div>
        )}

        {ctx.mode === 'example' && example && (
          <Notice tone="warn" title="예시 대화입니다">
            미리 작성한 가상 대화 기록입니다. 실제 AI가 만든 결과가 아니며, 소리는 재생되지 않습니다.
          </Notice>
        )}
        <TranscriptPanel
          entries={ctx.mode === 'example' ? (example ?? []) : rt.transcripts}
          labels={{ user: '학생(나)', ai: 'AI 선생님' }}
          title={ctx.mode === 'example' ? '예시 대화 기록(가상)' : '대화 자막'}
          onClear={ctx.mode === 'example' ? () => setExample(null) : rt.clearTranscripts}
          example={ctx.mode === 'example'}
        />
      </section>
      {dialog}
    </div>
  );
}

export default function LiveLabPage() {
  return (
    <LabShell lab="live">
      {(ctx) => <LiveLab key={ctx.mode} ctx={ctx} />}
    </LabShell>
  );
}
