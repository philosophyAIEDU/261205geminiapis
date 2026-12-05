import { describe, expect, it } from 'vitest';
import { apiErrorFromResponse, describeCloseCode, kindFromHttp, kindFromMediaError, modelStatusFromCheck } from '../../src/utils/errorMapper';

describe('errorMapper', () => {
  it('HTTP 상태·코드 → 오류 종류', () => {
    expect(kindFromHttp(400, 'API_KEY_INVALID')).toBe('INVALID_KEY');
    expect(kindFromHttp(401)).toBe('INVALID_KEY');
    expect(kindFromHttp(403)).toBe('PERMISSION');
    expect(kindFromHttp(400, 'FAILED_PRECONDITION')).toBe('BILLING');
    expect(kindFromHttp(429)).toBe('QUOTA');
    expect(kindFromHttp(400, 'INVALID_ARGUMENT')).toBe('BAD_REQUEST');
    expect(kindFromHttp(413)).toBe('FILE_SIZE');
    expect(kindFromHttp(503)).toBe('NETWORK');
    expect(kindFromHttp(418)).toBe('UNKNOWN');
  });
  it('모델 확인 결과 → 상태 배지', () => {
    expect(modelStatusFromCheck(200)).toBe('AVAILABLE');
    expect(modelStatusFromCheck(404)).toBe('UNSUPPORTED');
    expect(modelStatusFromCheck(429)).toBe('QUOTA_EXCEEDED');
    expect(modelStatusFromCheck(400, 'BILLING_REQUIRED')).toBe('BILLING_REQUIRED');
    expect(modelStatusFromCheck(403)).toBe('PERMISSION_REQUIRED');
  });
  it('미디어 권한 오류', () => {
    expect(kindFromMediaError(new DOMException('x', 'NotAllowedError'))).toBe('MEDIA_DENIED');
    expect(kindFromMediaError(new DOMException('x', 'NotAllowedError'), true)).toBe('SCREEN_CANCELLED');
    expect(kindFromMediaError(new DOMException('x', 'NotFoundError'))).toBe('MEDIA_NOT_FOUND');
  });
  it('WebSocket 종료 코드 설명', () => {
    expect(describeCloseCode(1008)).toContain('정책');
    expect(describeCloseCode(4000)).toContain('4000');
  });
  it('함수 오류 응답 → 친절한 한국어 메시지, 원문 키 없음', () => {
    const e = apiErrorFromResponse(429, { error: { code: 'RESOURCE_EXHAUSTED', message: 'quota: try later' } });
    expect(e.friendlyError.kind).toBe('QUOTA');
    expect(e.friendlyError.title).toMatch(/한도/);
    expect(e.friendlyError.help).toContain('자동으로 다시 요청하지 않습니다');
    expect(e.status).toBe(429);
  });
});
