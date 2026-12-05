import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
import { PageHeader, Notice, ExternalLink } from '../components/common/ui';
import { Accordion } from '../components/common/Accordion';
import { Term } from '../components/common/Term';
import { ApiExplainer } from '../components/lab/ApiExplainer';
import { EducationalUses } from '../components/lab/EducationalUses';
import { PEDAGOGY } from '../data/pedagogy';
import { LABS } from '../data/labs';
import { PRICING } from '../config/pricing';
import { CHECKED_AT, SOURCES } from '../config/sources';
import type { LabId } from '../config/models';

const ORDER: LabId[] = ['genie', 'live', 'translate', 'decision'];

/** 용어집 — 가이드 검색 대상이기도 함 */
export const GLOSSARY: Array<{ term: string; meaning: string }> = [
  { term: 'API', meaning: '프로그램끼리 대화하는 정해진 창구. 이 사이트가 교수님 대신 Google AI에 일을 맡기는 통로입니다.' },
  { term: 'API 키', meaning: 'Google AI를 쓸 수 있는 개인 "출입증". 비용이 이 키의 계정으로 청구되므로 비밀번호처럼 지켜야 합니다.' },
  { term: '모델', meaning: 'AI 두뇌 하나하나의 이름. 예: genie-4, gemini-4-live' },
  { term: '임시 토큰(Ephemeral token)', meaning: '진짜 API 키 대신 쓰는 1회용·단기 출입증. 짧은 시간 뒤 만료되어 유출되어도 피해가 작습니다.' },
  { term: '세션', meaning: '연결을 열어 두고 실시간으로 주고받는 한 번의 이용 시간.' },
  { term: 'WebSocket / WebRTC', meaning: '브라우저와 서버가 연결을 끊지 않고 계속 주고받는 통신 방식. 실시간 음성·영상에 씁니다.' },
  { term: '토큰(과금 단위)', meaning: 'AI가 글·소리·영상을 잘게 나눈 조각. 비용은 대개 100만 토큰당 가격으로 매겨집니다.' },
  { term: '무료 티어 / 유료 티어', meaning: '결제 연결 여부에 따른 사용 등급. 무료 티어 데이터는 제품 개선에 쓰일 수 있고, 유료 티어 데이터는 쓰이지 않습니다.' },
  { term: '시스템 지시문', meaning: 'AI의 역할·말투·규칙을 미리 정해 주는 글. 예: "정답을 바로 말하지 말고 질문으로 이끌어 줘"' },
  { term: '자막(Transcription)', meaning: '음성을 글로 받아 적은 것. Live·Translate는 내 말과 AI 말을 각각 자막으로 받을 수 있습니다.' },
  { term: '확률·신뢰도', meaning: 'Decision 1이 각 선택지에 매긴 가능성(합계 100%)과, 그 판단이 얼마나 확실한지를 나타내는 값.' },
  { term: '프록시(이 사이트 서버 경유)', meaning: '브라우저 대신 이 사이트의 서버 함수가 Google에 요청을 전달하는 방식. 키는 응답 후 바로 버려집니다.' },
  { term: '예시 모드', meaning: 'API를 호출하지 않고 미리 만들어 둔 가짜 결과로 화면 흐름만 보여 주는 모드. 비용이 들지 않습니다.' },
  { term: '레이트 리밋(429)', meaning: '짧은 시간에 너무 많이 요청했을 때 Google이 잠시 막는 것. 잠시 기다린 뒤 다시 시도하세요.' },
];

interface GuideSection {
  id: string;
  title: string;
  /** 검색용 평문 */
  text: string;
  body: ReactNode;
}

function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="list-decimal space-y-2 pl-6">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ol>
  );
}

const SECTIONS: GuideSection[] = [
  {
    id: 'about',
    title: '1. 이 사이트는 무엇인가요?',
    text: '교수님 본인의 Gemini API 키로 Google의 새 AI 4가지를 수업에 맞게 직접 체험하는 실험실입니다. 키 저장 안 함 예시 모드',
    body: (
      <div className="space-y-3">
        <p>
          교수님 본인의 <Term explain="Google AI를 쓸 수 있는 개인 출입증입니다. 비용이 이 키의 계정으로 청구됩니다.">Gemini API 키</Term>로 Google의 새 AI 4가지(Genie 4, Gemini 4 Live, Gemini 4 Live Translate, Gemini Decision 1)를 수업 상황에 맞게 직접 체험해 보는 실험실입니다.
        </p>
        <p>키가 없어도 <strong>예시 모드</strong>로 화면 흐름을 먼저 살펴볼 수 있습니다. 예시 모드는 API를 호출하지 않으며, 결과 화면에는 항상 "예시" 표시가 붙습니다.</p>
        <p>
          이 사이트는 <strong>교수님의 판단을 돕는 도구</strong>입니다. 점수 확정·학생 평가 같은 결정은 언제나 교수님이 하십니다.
        </p>
      </div>
    ),
  },
  {
    id: 'key',
    title: '2. 시작하기 — API 키 발급과 입력',
    text: 'Google AI Studio API 키 발급 결제 유료 티어 입력 확인',
    body: (
      <div className="space-y-3">
        <Steps
          items={[
            <>
              <ExternalLink href={SOURCES.apiKeyConsole}>Google AI Studio의 API 키 페이지</ExternalLink>에 Google 계정으로 로그인합니다.
            </>,
            '"API 키 만들기"를 눌러 키를 만들고 복사합니다(AIza로 시작하는 긴 글자).',
            <>
              Genie 4를 쓰려면 <ExternalLink href={SOURCES.billing}>결제(유료 티어)</ExternalLink>를 연결해야 합니다. 나머지 3개는 무료 티어로도 체험할 수 있습니다.
            </>,
            '이 사이트의 아무 실험실에서 "API 키" 칸에 붙여 넣고 "키 확인"을 누릅니다.',
            '확인이 끝나면 "실제 모드"로 바꿔 체험합니다.',
          ]}
        />
        <Notice tone="info">키는 탭을 닫거나 새로고침하면 사라집니다. 다시 붙여 넣어 주세요(안전을 위해 일부러 저장하지 않습니다).</Notice>
      </div>
    ),
  },
  {
    id: 'security',
    title: '3. 내 API 키는 어디로 가나요? (보안)',
    text: '키 저장 localStorage 쿠키 URL 메모리 임시 토큰 서버 로그 분석 도구',
    body: (
      <div className="space-y-3">
        <ul className="list-disc space-y-2 pl-6">
          <li>키는 이 탭의 메모리(React 상태)에만 있습니다. localStorage·sessionStorage·IndexedDB·쿠키·주소창(URL) 어디에도 저장하지 않습니다.</li>
          <li>
            실시간 API(Genie·Live·Translate)는 이 사이트 서버 함수가 키로{' '}
            <Term explain="진짜 키 대신 쓰는 1회용·단기 출입증. 짧은 시간 뒤 만료됩니다.">임시 토큰</Term>만 받아 브라우저에 넘깁니다. 브라우저는 그 토큰으로 Google에 직접 연결합니다.
          </li>
          <li>Decision 1은 서버 함수를 거치거나(기본), 교수님이 고르면 브라우저에서 Google로 직접 보냅니다. 어느 쪽이든 키는 요청 본문·헤더로만 전달되고, 서버는 응답 직후 버립니다.</li>
          <li>서버는 키·입력 내용·요청 본문을 기록(로그)하지 않습니다. 오류 코드와 상태만 남깁니다.</li>
          <li>제3자 분석·광고·오류 추적 도구를 쓰지 않습니다.</li>
        </ul>
        <Notice tone="warn">공용 PC에서는 사용 후 "키 지우기"를 누르고 탭을 닫아 주세요. 키가 유출되었다고 생각되면 Google AI Studio에서 키를 삭제하고 새로 만드세요.</Notice>
      </div>
    ),
  },
  {
    id: 'apis',
    title: '4. 4가지 API 쉬운 설명',
    text: `${ORDER.map((l) => `${LABS[l].apiName} ${LABS[l].koName} ${LABS[l].explainer.oneLiner} ${LABS[l].explainer.analogy}`).join(' ')}`,
    body: (
      <div className="space-y-3">
        <p>각 API를 열면 비유, 숫자로 보는 핵심, 넣는 것과 나오는 것, 수업 한 장면, 실제로 오가는 내용, 할 수 있는 것과 없는 것, 흔한 오해, 자주 묻는 질문, 용어를 차례로 설명합니다.</p>
        <p className="rounded-lg border border-live/30 bg-live-soft px-4 py-3">
          API라는 말 자체가 낯설다면{' '}
          <Link to="/learn" className="font-semibold text-live-ink underline">
            API 쉽게 배우기
          </Link>
          에서 식당 비유와 핵심 낱말 6가지부터 읽어 보세요.
        </p>
        {ORDER.map((l) => (
          <Accordion key={l} title={`${LABS[l].apiName} · ${LABS[l].koName}`}>
            <ApiExplainer lab={l} headingLevel={3} />
            <Link to={LABS[l].path} className="btn btn-primary mt-4">
              {LABS[l].koName} 열기
            </Link>
          </Accordion>
        ))}
      </div>
    ),
  },
  {
    id: 'pedagogy',
    title: '5. 수업에서 어떻게 활용할까요? (교육적 활용)',
    text: `교육적 활용 수업 설계 학습 이론 수업 단계 도입 전개 정리 평가 ${ORDER.map((l) => `${PEDAGOGY[l].headline} ${PEDAGOGY[l].theories.map((t) => t.name).join(' ')} ${PEDAGOGY[l].models.map((m) => m.name).join(' ')}`).join(' ')}`,
    body: (
      <div className="space-y-3">
        <p>기능을 아는 것과 수업에 쓰는 것은 다릅니다. 각 API가 수업에 더해 주는 교육적 가치, 연결되는 학습 이론, 수업 단계(도입·전개·정리·평가)별 활용법, 수업 모형, 흔한 함정과 대응을 정리했습니다.</p>
        <ul className="grid gap-3 md:grid-cols-2">
          {ORDER.map((l) => (
            <li key={l} className={`card lab-marker ${LABS[l].color.marker} p-4`}>
              <p className={`font-bold ${LABS[l].color.text}`}>{LABS[l].apiName}</p>
              <p className="mt-1">{PEDAGOGY[l].headline}</p>
            </li>
          ))}
        </ul>
        {ORDER.map((l) => (
          <Accordion key={l} title={`${LABS[l].apiName} 교육적 활용 자세히 보기`}>
            <EducationalUses lab={l} headingLevel={3} />
          </Accordion>
        ))}
      </div>
    ),
  },
  {
    id: 'modes',
    title: '6. 예시 모드와 실제 모드',
    text: '예시 모드 실제 모드 가짜 결과 비용 없음 배지',
    body: (
      <ul className="list-disc space-y-2 pl-6">
        <li>
          <strong>예시 모드</strong>: API를 호출하지 않고 미리 준비한 가짜 결과로 화면 흐름만 보여 줍니다. 비용이 없고, 결과에 "예시" 표시와 점선 테두리가 붙습니다.
        </li>
        <li>
          <strong>실제 모드</strong>: 교수님 키로 Google AI를 실제로 호출합니다. 실행 전에 무엇이 전송되고 비용이 대략 얼마인지 확인 창이 뜹니다.
        </li>
        <li>Genie 4의 예시 모드는 영상을 흉내 내지 않고 안내 그림만 보여 줍니다(가짜 영상을 만들지 않습니다).</li>
      </ul>
    ),
  },
  {
    id: 'cost',
    title: '7. 비용 관리',
    text: '비용 가격 과금 사용량 상한 세션 시간 Genie 초당 추정치 청구',
    body: (
      <div className="space-y-3">
        <ul className="list-disc space-y-2 pl-6">
          {ORDER.map((l) => (
            <li key={l}>
              <strong>{LABS[l].apiName}</strong>: {LABS[l].explainer.costSense} <span className="text-muted">({PRICING[l].freeTierNote})</span>
            </li>
          ))}
        </ul>
        <p>
          <Link to="/settings" className="font-medium text-live-ink underline">
            설정
          </Link>
          에서 실시간 세션 기본 시간·최대 시간, 실험실별 요청 수 상한을 정할 수 있습니다. 상한에 닿으면 이 사이트가 더 이상 요청을 보내지 않습니다.
        </p>
        <p>CSV 일괄 판단은 한 줄 = 한 요청입니다. 최대 줄 수(기본 50)를 정하고, 실패한 줄은 자동으로 다시 보내지 않습니다("실패한 행만 다시" 버튼을 직접 눌러야 함).</p>
        <Notice tone="warn">
          화면의 비용은 <ExternalLink href={SOURCES.pricing}>공식 가격</ExternalLink>({CHECKED_AT} 확인)으로 계산한 추정치이며 실제 청구액이 아닙니다. 실제 청구액은 Google 결제 페이지에서 확인하세요.
        </Notice>
      </div>
    ),
  },
  {
    id: 'data',
    title: '8. 데이터와 개인정보',
    text: '데이터 개인정보 무료 티어 제품 개선 유료 티어 학생 정보 동의 저장 내려받기',
    body: (
      <ul className="list-disc space-y-2 pl-6">
        <li>입력한 글·음성·영상·파일은 처리를 위해 Google로 전송됩니다.</li>
        <li>
          <Term explain="결제를 연결하지 않은 사용 등급입니다.">무료 티어</Term>: Google이 제품 개선에 사용할 수 있습니다(사람 검토 포함). 학생 자료는 넣지 않는 것이 안전합니다.
        </li>
        <li>
          <Term explain="결제를 연결한 사용 등급입니다.">유료 티어</Term>: 제품 개선에 사용하지 않습니다(오남용 감지를 위해 제한된 기간 기록). 자세한 내용은 <ExternalLink href={SOURCES.terms}>Google 약관</ExternalLink>을 확인하세요.
        </li>
        <li>실명·학번·연락처·건강 정보 등 개인정보는 지우고 넣으세요. 간호·보건 예시는 모두 가상 사례입니다.</li>
        <li>이 사이트 서버에는 결과가 저장되지 않습니다. 필요한 결과는 화면의 내려받기 버튼으로 교수님 PC에 저장하세요.</li>
        <li>수업안 빌더는 교수님이 동의할 때만 입력값을 이 브라우저에 저장합니다(API 키는 저장하지 않음).</li>
      </ul>
    ),
  },
  {
    id: 'ethics',
    title: '9. 수업 윤리 가이드',
    text: '윤리 동의 음성 복제 최종 판단 교수 평가 자동 확정 금지 상상 장면 사실 대체 활동',
    body: (
      <ul className="list-disc space-y-2 pl-6">
        <li>AI 사용 목적과 데이터 전송을 학생에게 미리 알리고, 원하지 않는 학생을 위한 대체 활동을 준비하세요.</li>
        <li>Decision 1 결과는 1차 참고 자료입니다. 이 사이트는 점수를 자동으로 확정하거나 학생에게 보내지 않습니다.</li>
        <li>Genie 4가 만든 세계는 사실의 재현이 아닌 "상상 장면"입니다. 관찰 후 실제 자료와 비교하는 활동으로 쓰세요.</li>
        <li>음성 복제 기능은 사용하지 않습니다. Live·Translate는 공식 프리셋 음성만 씁니다.</li>
        <li>실존 인물·브랜드·저작권 캐릭터를 재현하는 요청은 하지 마세요.</li>
        <li>통역 결과는 틀릴 수 있습니다. 숫자·날짜·안전 공지는 서면으로 다시 확인하세요.</li>
      </ul>
    ),
  },
  {
    id: 'trouble',
    title: '10. 문제 해결',
    text: '오류 문제 마이크 권한 401 403 429 키 오류 연결 끊김 소리 안 들림 결제 시간 초과',
    body: (
      <dl className="space-y-4">
        {[
          ['"키가 올바르지 않습니다"(401·400)', '키를 다시 복사해 붙여 넣으세요. 앞뒤 공백이 들어가지 않았는지 확인하세요.'],
          ['"권한이 없습니다"(403)', 'Genie 4는 유료 티어(결제 연결) 키에서만 됩니다. 키를 만든 프로젝트에 결제가 연결됐는지 확인하세요.'],
          ['"요청이 너무 많습니다"(429)', '잠시(1분 정도) 기다렸다가 다시 시도하세요. 이 사이트는 자동으로 계속 재시도하지 않습니다.'],
          ['마이크·카메라가 안 켜져요', '주소창 왼쪽 자물쇠 아이콘 → 사이트 설정에서 마이크·카메라를 "허용"으로 바꾸고 새로고침하세요(키는 다시 입력).'],
          ['AI 목소리가 안 들려요', '컴퓨터 볼륨과 실험실의 볼륨 슬라이더를 확인하세요. 블루투스 기기는 연결이 바뀌면 소리가 끊길 수 있습니다.'],
          ['세션이 갑자기 끝났어요', '공식 세션 시간 상한(Live 오디오 약 10분, 영상 포함 약 2분, Genie 120초) 또는 설정한 시간에 닿았을 수 있습니다. 새 세션을 시작하세요.'],
          ['Genie 화면이 검게 나와요', '첫 장면까지 5~9초 걸립니다. 학교 네트워크가 WebRTC를 막으면 WebSocket으로 한 번 전환을 시도합니다.'],
        ].map(([q, a]) => (
          <div key={q}>
            <dt className="font-bold">{q}</dt>
            <dd className="mt-1">{a}</dd>
          </div>
        ))}
      </dl>
    ),
  },
  {
    id: 'glossary',
    title: '11. 용어집',
    text: GLOSSARY.map((g) => `${g.term} ${g.meaning}`).join(' '),
    body: (
      <dl className="grid gap-3 md:grid-cols-2">
        {GLOSSARY.map((g) => (
          <div key={g.term} className="rounded-lg bg-bg p-4">
            <dt className="font-bold">{g.term}</dt>
            <dd className="mt-1">{g.meaning}</dd>
          </div>
        ))}
      </dl>
    ),
  },
];

export default function GuidePage() {
  const id = useId();
  const { hash } = useLocation();
  const [q, setQ] = useState('');
  useEffect(() => {
    // /guide#pedagogy 처럼 해시로 들어오면 해당 항목으로 이동
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);
  const shown = useMemo(() => {
    const k = q.trim().toLowerCase();
    return k ? SECTIONS.filter((s) => `${s.title} ${s.text}`.toLowerCase().includes(k)) : SECTIONS;
  }, [q]);

  return (
    <div>
      <PageHeader
        eyebrow="Guide"
        title="이용 가이드"
        description="처음 오신 교수님도 이 페이지만 읽으면 API가 무엇인지, 수업에 어떻게 활용할지, 키는 어떻게 다루는지, 비용·데이터·윤리는 어떻게 관리하는지 알 수 있도록 정리했습니다. 밑줄 친 용어에 마우스를 올리거나 눌러 보세요."
      />

      <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div role="search" className="mb-4">
            <label className="label" htmlFor={`${id}-q`}>
              가이드 검색
            </label>
            <div className="relative">
              <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input id={`${id}-q`} className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="예: 비용, 토큰, 마이크" />
            </div>
          </div>
          <nav aria-label="가이드 목차">
            <h2 className="mb-2 text-base">목차</h2>
            <ol className="space-y-1 text-[0.95rem]">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className={`block rounded-lg px-2 py-1.5 hover:bg-card ${shown.includes(s) ? '' : 'text-muted line-through'}`}>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <div className="min-w-0 space-y-6">
          <p role="status" aria-live="polite" className={q ? 'font-semibold' : 'sr-only'}>
            {q ? `"${q}" 검색 결과 ${shown.length}개 항목` : `${SECTIONS.length}개 항목`}
          </p>
          {shown.length === 0 && <Notice tone="info">검색 결과가 없습니다. 다른 낱말로 찾아보세요.</Notice>}
          {shown.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="card scroll-mt-24 p-6">
              <h2 id={`${s.id}-h`} className="mb-4 text-2xl">
                {s.title}
              </h2>
              {s.body}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
