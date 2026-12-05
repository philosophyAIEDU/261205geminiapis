import { CHECKED_AT, SOURCES } from './sources';
import { MODEL_IDS, type LabId } from './models';

export type VerifyStatus = 'VERIFIED' | 'UNVERIFIED' | 'NOT_SUPPORTED';

export interface Capability {
  status: VerifyStatus;
  sourceUrl?: string;
  checkedAt?: string; // 'YYYY-MM-DD'
  /** 교수님에게 보여줄 한글 설명 */
  note?: string;
}

export type MediaKind = 'image' | 'pdf' | 'audio' | 'video';

export interface ModelCapabilities {
  modelId: string;
  apiFamily: 'interactions' | 'live' | 'decisions';
  ephemeralToken: Capability;
  browserDirect: Capability;
  freeTier: Capability;
  transcripts?: Capability;
  proactiveVideo?: Capability;
  thinkingLevel?: Capability;
  bidirectionalTranslate?: Capability;
  systemInstruction?: Capability;
  textInput?: Capability;
  cameraInput?: Capability;
  screenShare?: Capability;
  presetVoices?: Capability;
  referenceImage?: Capability;
  multimodalInput?: Record<MediaKind, Capability>;
  /** 공식 세션 상한(초). 실험실 연장 상한으로 사용 */
  maxSessionSec?: Capability & { value?: number };
}

const v = (sourceUrl: string, note?: string): Capability => ({
  status: 'VERIFIED',
  sourceUrl,
  checkedAt: CHECKED_AT,
  note,
});
const no = (sourceUrl: string, note: string): Capability => ({
  status: 'NOT_SUPPORTED',
  sourceUrl,
  checkedAt: CHECKED_AT,
  note,
});
const unverified = (note: string, sourceUrl?: string): Capability => ({
  status: 'UNVERIFIED',
  sourceUrl,
  checkedAt: CHECKED_AT,
  note,
});

export const CAPABILITIES: Record<LabId, ModelCapabilities> = {
  genie: {
    modelId: MODEL_IDS.genie,
    apiFamily: 'interactions',
    ephemeralToken: v(
      SOURCES.genieGuide,
      '서버(Netlify Function)가 인터랙션을 만들고 그 인터랙션 전용 세션 토큰(auth_tokens/...)을 발급합니다.',
    ),
    browserDirect: v(
      SOURCES.genieGuide,
      '브라우저는 세션 토큰으로 Google에 WebRTC(권장) 또는 WebSocket으로 직접 연결합니다.',
    ),
    freeTier: no(SOURCES.pricing, '무료 티어가 없습니다. 결제가 설정된 유료 티어 키가 필요합니다.'),
    referenceImage: v(
      SOURCES.genieModel,
      '시작 이미지 1장(16:9). WebRTC 연결 시 JPEG 48KB 이하로 압축해야 합니다.',
    ),
    textInput: v(SOURCES.genieGuide, '세션 중 텍스트로 환경 변화를 지시할 수 있습니다(반영까지 약 1~2초).'),
    cameraInput: no(SOURCES.genieGuide, 'Genie 4는 마이크·카메라 실시간 입력을 받지 않습니다.'),
    systemInstruction: no(SOURCES.genieModel, '시스템 지시문·도구 호출을 지원하지 않습니다.'),
    maxSessionSec: {
      ...v(SOURCES.genieModel, '세션당 최대 120초(시각적 일관성은 처음 45~90초가 가장 좋음).'),
      value: 120,
    },
  },
  live: {
    modelId: MODEL_IDS.live,
    apiFamily: 'live',
    ephemeralToken: v(SOURCES.ephemeralTokens, 'v1beta 임시 토큰(1회 사용, 짧은 만료)을 서버에서 발급합니다.'),
    browserDirect: v(SOURCES.liveOverview, '임시 토큰으로 브라우저에서 WebSocket(WSS) 직접 연결을 공식 권장합니다.'),
    freeTier: v(SOURCES.pricing, '무료 티어에서 사용 가능합니다(무료 티어 데이터는 제품 개선에 사용될 수 있음).'),
    transcripts: v(SOURCES.liveCapabilities, '입력(내 말)·출력(AI 답변) 자막을 받을 수 있습니다.'),
    proactiveVideo: v(SOURCES.liveModel, 'Proactive Video: 카메라·화면 장면을 보고 AI가 먼저 말을 걸 수 있습니다.'),
    thinkingLevel: v(SOURCES.liveModel, '사고 수준: 기본(MINIMAL, 가장 빠름) / LOW / MEDIUM / HIGH'),
    systemInstruction: v(SOURCES.liveOverview, 'AI 선생님의 역할·말투를 시스템 지시문으로 정할 수 있습니다.'),
    textInput: v(SOURCES.liveModel, '텍스트 입력도 지원합니다.'),
    cameraInput: v(SOURCES.liveCapabilities, '카메라 영상은 이미지(JPEG)로 초당 최대 1장 전송합니다.'),
    screenShare: v(SOURCES.liveCapabilities, '화면 공유도 이미지(JPEG)로 초당 최대 1장 전송합니다.'),
    presetVoices: v(SOURCES.liveModel, '2,000개 이상의 프리셋 음성을 지원합니다. (음성 복제 기능은 이 사이트에서 사용하지 않습니다)'),
    maxSessionSec: {
      ...v(
        SOURCES.liveSession,
        '압축 없이 오디오 전용 세션 최대 15분, 오디오+영상 세션 최대 2분, 연결 수명 약 10분.',
      ),
      value: 600,
    },
  },
  translate: {
    modelId: MODEL_IDS.translate,
    apiFamily: 'live',
    ephemeralToken: v(SOURCES.translateGuide, 'v1beta 임시 토큰에 번역 설정을 고정해 발급합니다.'),
    browserDirect: v(SOURCES.translateGuide, '임시 토큰으로 브라우저에서 WebSocket 직접 연결.'),
    freeTier: v(SOURCES.pricing, '무료 티어에서 사용 가능합니다(무료 티어 데이터는 제품 개선에 사용될 수 있음).'),
    transcripts: v(SOURCES.translateGuide, '원문 자막(inputAudioTranscription)과 번역 자막(outputAudioTranscription)을 받을 수 있습니다.'),
    systemInstruction: v(
      SOURCES.translateGuide,
      '4세대부터 번역 용어집·격식(존댓말 등) 안내용 시스템 지시문을 세션 시작 시 1회 지정할 수 있습니다.',
    ),
    textInput: no(SOURCES.translateGuide, '입력은 음성만 가능합니다. 텍스트 입력은 지원하지 않습니다.'),
    bidirectionalTranslate: no(
      SOURCES.translateGuide,
      '한 세션은 하나의 목표 언어로만 번역합니다(원본 언어는 자동 감지). 양방향은 "방향 전환"으로 세션을 다시 시작합니다.',
    ),
    presetVoices: v(
      SOURCES.translateGuide,
      '프리셋 음성을 고르면 모든 화자에게 같은 목소리를 씁니다. 음성을 지정하지 않으면 화자 목소리를 흉내 내는 "즉시 음성 복제"가 기본이므로, 이 사이트는 항상 프리셋 음성을 지정합니다.',
    ),
    cameraInput: no(SOURCES.translateGuide, '음성 입력만 지원합니다.'),
    maxSessionSec: {
      ...v(SOURCES.liveSession, 'Live API 연결 수명 약 10분, 오디오 세션 최대 15분(압축 없이).'),
      value: 600,
    },
  },
  decision: {
    modelId: MODEL_IDS.decision,
    apiFamily: 'decisions',
    ephemeralToken: no(SOURCES.ephemeralTokens, '임시 토큰은 Live API 전용입니다. Decisions API는 키로 호출합니다.'),
    browserDirect: v(
      SOURCES.decisionsGuide,
      'Google 서버가 브라우저 CORS 요청을 허용합니다(2026-12-05 사전 요청 확인). 이 사이트는 기본적으로 Netlify Function을 거쳐 호출하고, 큰 파일은 브라우저 직접 호출을 선택할 수 있습니다.',
    ),
    freeTier: v(SOURCES.pricing, '무료 티어 사용 가능(무료 티어 데이터는 제품 개선에 사용될 수 있음).'),
    multimodalInput: {
      image: v(SOURCES.decisionsGuide, 'PNG·JPEG·WEBP·HEIC·HEIF·GIF·BMP·TIFF'),
      pdf: v(SOURCES.decisionsGuide, 'PDF(인라인 최대 50MB — 이 사이트 경유 시 4MB)'),
      audio: v(SOURCES.decisionsGuide, 'WAV·MP3·AIFF·AAC·OGG·FLAC·M4A·OPUS·WEBM 등'),
      video: v(SOURCES.decisionsGuide, 'MP4·MPEG·MOV·AVI·WEBM·WMV·FLV·3GPP'),
    },
    systemInstruction: no(SOURCES.decisionsGuide, 'Decision 1은 글을 생성하지 않습니다. 질문 지시문(instructions)만 사용합니다.'),
  },
};

/** SynthID 워터마크 — 이번 조사 범위의 공식 문서에서 확인하지 못함 */
export const SYNTHID_NOTICE: Capability = unverified(
  '생성 오디오·영상의 SynthID 워터마크 포함 여부는 이번에 확인한 공식 문서에서 찾지 못했습니다. 공식 약관 확인이 필요합니다.',
);

export const isEnabled = (c?: Capability): boolean => c?.status === 'VERIFIED';

export const statusLabel: Record<VerifyStatus, string> = {
  VERIFIED: '공식 확인',
  UNVERIFIED: '미확인',
  NOT_SUPPORTED: '지원 안 함',
};
