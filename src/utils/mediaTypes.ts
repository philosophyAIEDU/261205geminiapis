/**
 * Decisions API 입력 블록 MIME 형식 (공식 표 그대로)
 * 출처: https://aistudio.google.com/docs/decisions-api (Input blocks 표, 2026-12-05 확인)
 * 🔴 공식 문서: "Always set the MIME type to the real file format" — 브라우저가 알려 주는 형식을 공식 표기로 맞춥니다.
 */
export type BlockType = 'image' | 'audio' | 'video' | 'document';

export const SUPPORTED_MIME: Record<BlockType, string[]> = {
  image: ['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif', 'image/gif', 'image/bmp', 'image/tiff'],
  audio: ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/aiff', 'audio/aac', 'audio/ogg', 'audio/flac', 'audio/m4a', 'audio/opus', 'audio/webm', 'audio/l16', 'audio/alaw', 'audio/mulaw'],
  video: ['video/mp4', 'video/mpeg', 'video/mov', 'video/avi', 'video/webm', 'video/wmv', 'video/x-flv', 'video/3gpp'],
  document: ['application/pdf'],
};

/** 브라우저 MIME/확장자 → 공식 MIME */
const ALIASES: Record<string, string> = {
  'image/jpg': 'image/jpeg',
  'audio/x-wav': 'audio/wav',
  'audio/wave': 'audio/wav',
  'audio/vnd.wave': 'audio/wav',
  'audio/x-aiff': 'audio/aiff',
  'audio/x-flac': 'audio/flac',
  'audio/x-m4a': 'audio/m4a',
  'audio/mp4': 'audio/m4a',
  'video/quicktime': 'video/mov',
  'video/x-msvideo': 'video/avi',
  'video/x-ms-wmv': 'video/wmv',
};
const EXT: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
  gif: 'image/gif',
  bmp: 'image/bmp',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  wav: 'audio/wav',
  mp3: 'audio/mp3',
  aif: 'audio/aiff',
  aiff: 'audio/aiff',
  aac: 'audio/aac',
  ogg: 'audio/ogg',
  flac: 'audio/flac',
  m4a: 'audio/m4a',
  opus: 'audio/opus',
  mp4: 'video/mp4',
  mpeg: 'video/mpeg',
  mpg: 'video/mpeg',
  mov: 'video/mov',
  avi: 'video/avi',
  wmv: 'video/wmv',
  flv: 'video/x-flv',
  '3gp': 'video/3gpp',
  pdf: 'application/pdf',
};

export function resolveMime(name: string, browserType: string): { mime: string; block: BlockType } | null {
  const candidates = [ALIASES[browserType] ?? browserType, EXT[name.split('.').pop()?.toLowerCase() ?? '']].filter(Boolean);
  for (const c of candidates) {
    for (const [block, list] of Object.entries(SUPPORTED_MIME) as Array<[BlockType, string[]]>) {
      if (list.includes(c)) return { mime: c, block };
    }
  }
  return null;
}

export const BLOCK_LABEL: Record<BlockType, string> = { image: '이미지', audio: '오디오', video: '영상', document: 'PDF 문서' };

/** 업로드 상한 — Netlify Function 경유는 요청 본문 6MB 제한(base64 약 1.33배)으로 4MB, 브라우저 직접은 사이트 정책 20MB */
export const UPLOAD_LIMIT_BYTES = { proxy: 4 * 1024 * 1024, direct: 20 * 1024 * 1024 } as const;
