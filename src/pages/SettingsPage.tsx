import { useId, useState, type FormEvent } from 'react';
import { LAB_LIST } from '../data/labs';
import { CAPABILITIES } from '../config/capabilities';
import { SOURCES } from '../config/sources';
import { DEFAULT_LIMITS, useSettings } from '../contexts/SettingsContext';
import { ApiKeyPanel } from '../components/lab/ApiKeyPanel';
import { ExternalLink, Notice, PageHeader } from '../components/common/ui';

const STEPS = [
  { title: 'Google AI Studio 접속', body: 'Google 계정으로 로그인합니다.', link: SOURCES.apiKeyConsole },
  { title: '"API 키 만들기" 클릭', body: '프로젝트를 고르거나 새로 만들면 키가 생성됩니다.' },
  { title: '키 복사 → 이 페이지에 붙여넣기', body: '"키 사용하기"를 누른 뒤 "연결 확인"을 누르세요.' },
  { title: '(선택) 결제 설정', body: 'Genie 4는 유료 티어 전용입니다. 다른 세 API는 무료 티어로 체험할 수 있습니다.', link: SOURCES.billing },
];

export default function SettingsPage() {
  const { limits, setLimits, skipConfirm, setSkipConfirm } = useSettings();
  const [draft, setDraft] = useState(limits);
  const [saved, setSaved] = useState(false);
  const id = useId();

  const onSave = (e: FormEvent) => {
    e.preventDefault();
    const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(n || lo)));
    const next = {
      defaultSessionSec: clamp(draft.defaultSessionSec, 15, 600),
      maxSessionSec: clamp(draft.maxSessionSec, 30, 600),
      maxRequestsPerLab: clamp(draft.maxRequestsPerLab, 1, 5000),
    };
    if (next.defaultSessionSec > next.maxSessionSec) next.defaultSessionSec = next.maxSessionSec;
    setLimits(next);
    setDraft(next);
    setSaved(true);
  };

  return (
    <div>
      <PageHeader eyebrow="SETTINGS" title="API 연결 설정" description="교수님의 Gemini API 키를 연결하고, 비용이 과하게 나가지 않도록 사용 한도를 정합니다." />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <ApiKeyPanel />
        <section className="card p-5" aria-labelledby={`${id}-steps`}>
          <h2 id={`${id}-steps`} className="text-xl">
            API 키 발급 4단계
          </h2>
          <ol className="mt-3 space-y-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-soft font-bold text-gold-ink">{i + 1}</span>
                <div>
                  <p className="font-semibold">{s.title}</p>
                  <p className="text-muted">{s.body}</p>
                  {s.link && <ExternalLink href={s.link}>공식 페이지 열기</ExternalLink>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="card mt-6 p-5" aria-labelledby={`${id}-limits`}>
        <h2 id={`${id}-limits`} className="text-xl">
          사용량 한도(이 탭에서만 적용)
        </h2>
        <p className="mt-1 text-muted">새로고침하면 기본값으로 돌아갑니다. 실제 결제 한도는 Google Cloud 결제 설정에서 정하세요.</p>
        <form onSubmit={onSave} className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <label className="label" htmlFor={`${id}-def`}>
              실시간 세션 기본 시간(초)
            </label>
            <input id={`${id}-def`} type="number" min={15} max={600} className="input" value={draft.defaultSessionSec} onChange={(e) => setDraft({ ...draft, defaultSessionSec: Number(e.target.value) })} />
          </div>
          <div>
            <label className="label" htmlFor={`${id}-max`}>
              세션 최대 연장 시간(초)
            </label>
            <input id={`${id}-max`} type="number" min={30} max={600} className="input" value={draft.maxSessionSec} onChange={(e) => setDraft({ ...draft, maxSessionSec: Number(e.target.value) })} />
            <p className="mt-1 text-sm text-muted">각 API의 공식 상한(Genie 120초, 영상 포함 Live 약 2분)이 우선 적용됩니다.</p>
          </div>
          <div>
            <label className="label" htmlFor={`${id}-req`}>
              실험실별 최대 요청 수
            </label>
            <input id={`${id}-req`} type="number" min={1} max={5000} className="input" value={draft.maxRequestsPerLab} onChange={(e) => setDraft({ ...draft, maxRequestsPerLab: Number(e.target.value) })} />
          </div>
          <div className="flex flex-wrap items-center gap-2 md:col-span-3">
            <button type="submit" className="btn-primary">
              한도 적용
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setDraft(DEFAULT_LIMITS);
                setLimits(DEFAULT_LIMITS);
                setSaved(true);
              }}
            >
              기본값으로
            </button>
            {saved && (
              <span role="status" className="text-sm text-ok">
                적용했습니다.
              </span>
            )}
          </div>
        </form>
      </section>

      <section className="card mt-6 p-5" aria-labelledby={`${id}-confirm`}>
        <h2 id={`${id}-confirm`} className="text-xl">
          실행 전 확인 창
        </h2>
        <p className="mt-1 text-muted">"다시 묻지 않기"를 선택한 실험실을 여기서 다시 켤 수 있습니다.</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {LAB_LIST.map((l) => (
            <li key={l.id}>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5" checked={!skipConfirm[l.id]} onChange={(e) => setSkipConfirm(l.id, !e.target.checked)} />
                {l.apiName} 실행 전 확인하기
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6" aria-labelledby={`${id}-cap`}>
        <h2 id={`${id}-cap`} className="text-xl">
          모델 정보
        </h2>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {LAB_LIST.map((l) => (
            <li key={l.id} className="card p-4">
              <p className="font-semibold">{l.apiName}</p>
              <p className="text-sm text-muted">
                모델 이름 <code>{CAPABILITIES[l.id].modelId}</code>
              </p>
              <p className="mt-1 text-sm">{CAPABILITIES[l.id].freeTier.note}</p>
            </li>
          ))}
        </ul>
        <Notice tone="info" className="mt-4">
          "연결 확인"은 각 모델 정보를 조회할 뿐 AI를 실행하지 않습니다. 모델 조회가 성공해도 결제 상태·지역에 따라 실제 실행이 실패할 수 있습니다.
        </Notice>
      </section>
    </div>
  );
}
