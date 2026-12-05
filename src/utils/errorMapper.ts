/**
 * HTTP 상태·오류 코드 → 모델 상태·교수님용 안내 문구 (이 파일 한 곳에서만 관리)
 */
export type ModelStatus =
  | 'UNCHECKED'
  | 'AVAILABLE'
  | 'PERMISSION_REQUIRED'
  | 'BILLING_REQUIRED'
  | 'QUOTA_EXCEEDED'
  | 'UNSUPPORTED'
  | 'ERROR';

export const MODEL_STATUS_TEXT: Record<ModelStatus, string> = {
  UNCHECKED: '연결 확인 전',
  AVAILABLE: '사용 가능',
  PERMISSION_REQUIRED: '추가 권한 필요',
  BILLING_REQUIRED: '결제 설정 필요',
  QUOTA_EXCEEDED: '사용량 한도 초과',
  UNSUPPORTED: '지원하지 않는 모델',
  ERROR: '연결 오류',
};

export type ErrorKind =
  | 'NO_KEY'
  | 'INVALID_KEY'
  | 'PERMISSION'
  | 'BILLING'
  | 'QUOTA'
  | 'MEDIA_DENIED'
  | 'MEDIA_NOT_FOUND'
  | 'SCREEN_CANCELLED'
  | 'WS_CLOSED'
  | 'OFFLINE'
  | 'FILE_TYPE'
  | 'FILE_SIZE'
  | 'SCHEMA'
  | 'TIMEOUT_SESSION'
  | 'BROWSER_UNSUPPORTED'
  | 'SAFETY'
  | 'BAD_REQUEST'
  | 'NETWORK'
  | 'UNKNOWN';

export interface FriendlyError {
  kind: ErrorKind;
  title: string;
  help: string;
  /** 접이식 "개발자 정보" */
  devCode?: string;
  /** 다시 연결/설정으로 이동 등 안내 링크 */
  action?: { label: string; to: string };
}

const T: Record<ErrorKind, Omit<FriendlyError, 'kind' | 'devCode'>> = {
  NO_KEY: { title: 'API 키를 먼저 입력해 주세요.', help: '상단 키 입력란이나 API 연결 설정 페이지에서 키를 입력할 수 있습니다.', action: { label: 'API 연결 설정으로 이동', to: '/settings' } },
  INVALID_KEY: { title: '키가 올바르지 않습니다.', help: 'Google AI Studio에서 키를 다시 복사해 붙여 넣어 주세요. 앞뒤 공백이 없는지 확인해 주세요.', action: { label: 'API 연결 설정으로 이동', to: '/settings' } },
  PERMISSION: { title: '이 키로는 해당 모델을 사용할 수 없습니다.', help: 'Google AI Studio에서 키의 프로젝트와 사용 권한(API 제한 설정)을 확인해 주세요.' },
  BILLING: { title: '결제 설정이나 선불 크레딧을 확인해 주세요.', help: 'Google AI Studio(ai.studio/projects)에서 이 키의 프로젝트 결제 설정과 선불 크레딧 잔액을 확인해 주세요. 크레딧이 모두 소진되면 충전하기 전까지 요청이 거절됩니다. Genie 4는 무료 티어가 없습니다.' },
  QUOTA: { title: '사용량 한도를 초과했습니다.', help: '잠시 후 다시 시도하거나 Google AI Studio에서 사용량 한도를 확인해 주세요. 이 사이트는 자동으로 다시 요청하지 않습니다.' },
  MEDIA_DENIED: { title: '마이크·카메라 권한이 거부되었습니다.', help: '브라우저 주소창 왼쪽 자물쇠(또는 설정) 아이콘에서 마이크·카메라 권한을 "허용"으로 바꾼 뒤 다시 시도해 주세요.' },
  MEDIA_NOT_FOUND: { title: '마이크나 카메라를 찾지 못했습니다.', help: '장치가 연결되어 있는지, 다른 프로그램이 사용 중이지 않은지 확인해 주세요.' },
  SCREEN_CANCELLED: { title: '화면 공유가 취소되었습니다.', help: '대화는 계속됩니다. 필요하면 화면 공유 버튼을 다시 눌러 주세요.' },
  WS_CLOSED: { title: '연결이 종료되었습니다.', help: '"다시 연결" 버튼을 눌러 새 세션을 시작할 수 있습니다.' },
  OFFLINE: { title: '인터넷 연결이 끊어졌습니다.', help: '네트워크 연결을 확인한 뒤 다시 시도해 주세요.' },
  FILE_TYPE: { title: '지원하지 않는 파일 형식입니다.', help: '허용되는 형식을 확인해 주세요.' },
  FILE_SIZE: { title: '파일이 너무 큽니다.', help: '파일 크기를 줄이거나 허용 크기를 확인해 주세요.' },
  SCHEMA: { title: 'API 응답 형식이 바뀌었을 수 있습니다.', help: '아래 "원본 JSON 보기"에서 실제 응답을 확인할 수 있습니다. 사이트 관리자에게 알려 주세요.' },
  TIMEOUT_SESSION: { title: '설정한 시간이 끝나 자동 종료했습니다.', help: '더 사용하려면 새 세션을 시작해 주세요. 세션을 시작할 때마다 비용이 생길 수 있습니다.' },
  BROWSER_UNSUPPORTED: { title: '이 브라우저는 필요한 기능을 지원하지 않습니다.', help: '최신 Chrome 또는 Edge 브라우저를 권장합니다.' },
  SAFETY: { title: '안전 필터에 의해 요청이 차단되었습니다.', help: '실존 인물·민감한 내용·저작권 브랜드가 포함되어 있지 않은지 확인해 주세요.' },
  BAD_REQUEST: { title: '요청 값에 문제가 있습니다.', help: '입력값(질문 수, 선택지 개수, 파일 형식 등)을 확인해 주세요.' },
  NETWORK: { title: '서버에 연결하지 못했습니다.', help: '잠시 후 다시 시도해 주세요.' },
  UNKNOWN: { title: '알 수 없는 오류가 발생했습니다.', help: '잠시 후 다시 시도해 주세요. 계속되면 개발자 정보를 함께 알려 주세요.' },
};

export function friendly(kind: ErrorKind, devCode?: string, detail?: string): FriendlyError {
  const base = T[kind];
  return { kind, ...base, help: detail ? `${base.help} (${detail})` : base.help, devCode };
}

/** Google/Function 의 HTTP 상태 + 오류 코드 → 오류 종류 */
export function kindFromHttp(status: number, code?: string | null, message?: string | null): ErrorKind {
  const c = (code ?? '').toUpperCase();
  // 선불 크레딧 소진·결제 문제는 상태 코드와 상관없이 결제 안내로
  if (status === 402 || /PREPAY|CREDITS? (ARE |IS )?DEPLETED|BILLING/.test((message ?? '').toUpperCase())) return 'BILLING';
  if (c.includes('API_KEY_INVALID') || c.includes('INVALID_KEY')) return 'INVALID_KEY';
  if (c.includes('BILLING') || c.includes('FAILED_PRECONDITION')) return 'BILLING';
  if (c.includes('SAFETY') || c.includes('PROHIBITED') || c.includes('BLOCKLIST') || c.includes('CONTENT_BLOCKED')) return 'SAFETY';
  if (status === 429 || c.includes('RESOURCE_EXHAUSTED') || c.includes('QUOTA')) return 'QUOTA';
  if (status === 401) return 'INVALID_KEY';
  if (status === 403) return 'PERMISSION';
  if (status === 404) return 'PERMISSION';
  if (status === 400) return c.includes('INVALID_ARGUMENT') && c.includes('KEY') ? 'INVALID_KEY' : 'BAD_REQUEST';
  if (status === 413) return 'FILE_SIZE';
  if (status === 504 || status === 502 || status === 503) return 'NETWORK';
  return 'UNKNOWN';
}

/** 모델 조회 결과 → 모델 상태 */
export function modelStatusFromCheck(httpStatus: number, code?: string | null): ModelStatus {
  if (httpStatus >= 200 && httpStatus < 300) return 'AVAILABLE';
  if (httpStatus === 404) return 'UNSUPPORTED';
  const k = kindFromHttp(httpStatus, code);
  switch (k) {
    case 'BILLING':
      return 'BILLING_REQUIRED';
    case 'QUOTA':
      return 'QUOTA_EXCEEDED';
    case 'PERMISSION':
      return 'PERMISSION_REQUIRED';
    case 'INVALID_KEY':
      return 'ERROR';
    default:
      return 'ERROR';
  }
}

/** getUserMedia / getDisplayMedia 예외 → 오류 종류 */
export function kindFromMediaError(e: unknown, screen = false): ErrorKind {
  const name = e instanceof DOMException || e instanceof Error ? e.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return screen ? 'SCREEN_CANCELLED' : 'MEDIA_DENIED';
  if (name === 'NotFoundError' || name === 'OverconstrainedError' || name === 'NotReadableError') return 'MEDIA_NOT_FOUND';
  if (name === 'AbortError' && screen) return 'SCREEN_CANCELLED';
  if (name === 'TypeError') return 'BROWSER_UNSUPPORTED';
  return 'UNKNOWN';
}

/** WebSocket 종료 코드 설명 */
export function describeCloseCode(code: number): string {
  if (code === 1000) return '정상 종료(1000)';
  if (code === 1006) return '비정상 종료(1006) — 네트워크 또는 인증 문제일 수 있습니다';
  if (code === 1007) return '잘못된 데이터(1007) — 설정 값이 거부되었을 수 있습니다';
  if (code === 1008) return '정책 위반(1008) — 토큰 만료·권한 문제일 수 있습니다';
  if (code === 1011) return '서버 오류(1011)';
  return `종료 코드 ${code}`;
}

/** Google 이 보낸 종료 이유 정리: 토큰·키 모양 문자열 제거, 200자 제한 */
export function sanitizeCloseReason(reason: string | undefined | null): string {
  return (reason ?? '')
    .replace(/auth_tokens\/[\w-]+/g, '[토큰]')
    .replace(/AIza[\w-]{10,}/g, '[키]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
}

/** WebSocket 종료 코드 + Google 종료 이유 → 안내 오류 (1011 은 할당량·결제 문제일 때도 쓰임) */
export function friendlyFromClose(code: number, reason?: string | null): FriendlyError {
  const r = sanitizeCloseReason(reason);
  const u = r.toUpperCase();
  let kind: ErrorKind = 'WS_CLOSED';
  if (/QUOTA|EXCEEDED|RESOURCE_EXHAUSTED|RATE LIMIT/.test(u)) kind = 'QUOTA';
  else if (/BILLING|PAID TIER|PREPAY|CREDIT/.test(u)) kind = 'BILLING';
  else if (/PERMISSION|NOT FOUND|NOT SUPPORTED|UNSUPPORTED|NOT ENABLED|DENIED/.test(u)) kind = 'PERMISSION';
  else if (/SAFETY|BLOCKED|PROHIBITED/.test(u)) kind = 'SAFETY';
  const detail = r ? `${describeCloseCode(code)} — Google 메시지: "${r}"` : `${describeCloseCode(code)} — Google이 이유를 보내지 않았습니다`;
  return friendly(kind, `WS_${code}`, detail);
}

/** Function 응답 오류 형태 */
export interface ApiErrorBody {
  error?: { code?: string; status?: number; message?: string };
}

export class ApiError extends Error {
  constructor(
    public friendlyError: FriendlyError,
    public status: number,
    /** 원본 응답(개발자 정보용, 키 없음) */
    public raw?: unknown,
  ) {
    super(friendlyError.title);
  }
}

export function apiErrorFromResponse(status: number, body: ApiErrorBody | null): ApiError {
  const code = body?.error?.code ?? `HTTP_${status}`;
  const msg = body?.error?.message;
  const kind = kindFromHttp(status, code, msg);
  const detail = msg && msg.includes(':') ? msg.split(':').slice(1).join(':').trim() : undefined;
  return new ApiError(friendly(kind, `${status} ${code}`, detail), status);
}
