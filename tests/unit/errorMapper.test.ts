import { describe, expect, it } from 'vitest';
import { apiErrorFromResponse, describeCloseCode, friendlyFromClose, kindFromHttp, kindFromMediaError, modelStatusFromCheck, sanitizeCloseReason } from '../../src/utils/errorMapper';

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

describe('friendlyFromClose', () => {
  it('1011 + 할당량 메시지는 사용량 한도로 안내하고 Google 메시지를 보여 준다', () => {
    const e = friendlyFromClose(1011, 'You exceeded your current quota, please check your plan and billing details.');
    expect(e.kind).toBe('QUOTA');
    expect(e.help).toContain('exceeded your current quota');
    expect(e.devCode).toBe('WS_1011');
  });
  it('이유가 없으면 그렇다고 알려 준다', () => {
    expect(friendlyFromClose(1011, '').help).toContain('이유를 보내지 않았습니다');
  });
  it('토큰·키 모양 문자열은 지운다', () => {
    const r = sanitizeCloseReason('bad auth_tokens/abc123 and AIzaSyABCDEFGHIJKLMNOP');
    expect(r).not.toContain('abc123');
    expect(r).not.toContain('AIza');
  });
});

describe('선불 크레딧 소진', () => {
  const msg = 'Google API가 요청을 거절했습니다: Your prepayment credits are depleted. Please go to AI Studio to manage your project and billing.';
  it('HTTP 오류 메시지로 결제 안내를 고른다', () => {
    expect(kindFromHttp(429, 'UPSTREAM_RESOURCE_EXHAUSTED', msg)).toBe('BILLING');
    expect(kindFromHttp(400, 'UPSTREAM_X', msg)).toBe('BILLING');
    expect(kindFromHttp(402, null)).toBe('BILLING');
    expect(apiErrorFromResponse(400, { error: { code: 'UPSTREAM_X', message: msg } }).friendlyError.kind).toBe('BILLING');
  });
  it('실시간 연결 종료 이유로도 결제 안내를 고른다', () => {
    expect(friendlyFromClose(1011, 'Your prepayment credits are depleted.').kind).toBe('BILLING');
  });
});
