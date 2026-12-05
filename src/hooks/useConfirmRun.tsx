import { useCallback, useRef, useState, type ReactNode } from 'react';
import type { LabId } from '../config/models';
import { LABS } from '../data/labs';
import { PRICING } from '../config/pricing';
import { Dialog } from '../components/common/Dialog';
import { useSettings } from '../contexts/SettingsContext';

export interface ConfirmInfo {
  /** 무엇을 실행하는지 */
  action: string;
  /** 요청 수·세션 시간 등 */
  details: string[];
  /** 예상 비용(사이트 계산값) 문구 */
  costText?: string;
}

/**
 * 실제 API 실행 전 확인 — "이번 탭에서 다시 묻지 않기" 지원(탭 메모리만, 저장 안 함).
 * 반환된 dialog 요소를 컴포넌트 트리에 렌더링해야 합니다.
 */
export function useConfirmRun(lab: LabId): { confirm: (info: ConfirmInfo) => Promise<boolean>; dialog: ReactNode } {
  const { skipConfirm, setSkipConfirm } = useSettings();
  const [info, setInfo] = useState<ConfirmInfo | null>(null);
  const [dontAsk, setDontAsk] = useState(false);
  const resolver = useRef<((v: boolean) => void) | null>(null);

  const confirm = useCallback(
    (i: ConfirmInfo) => {
      if (skipConfirm[lab]) return Promise.resolve(true);
      setDontAsk(false);
      setInfo(i);
      return new Promise<boolean>((resolve) => {
        resolver.current = resolve;
      });
    },
    [lab, skipConfirm],
  );

  const finish = (v: boolean) => {
    if (v && dontAsk) setSkipConfirm(lab, true);
    resolver.current?.(v);
    resolver.current = null;
    setInfo(null);
  };

  const p = PRICING[lab];
  const dialog = (
    <Dialog
      open={!!info}
      title={`${LABS[lab].apiName} 실행 확인`}
      onClose={() => finish(false)}
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={() => finish(false)}>
            취소
          </button>
          <button type="button" className="btn-primary" onClick={() => finish(true)}>
            실행하기
          </button>
        </>
      }
    >
      {info && (
        <div className="space-y-3">
          <p className="font-semibold">{info.action}</p>
          <ul className="list-disc space-y-1 pl-5">
            {info.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
            <li>{p.freeTier ? p.freeTierNote : '무료 티어가 없습니다. 유료 티어 키에 비용이 청구됩니다.'}</li>
            {info.costText && <li>예상 비용(사이트 계산값): {info.costText}</li>}
            <li>입력한 자료는 Google API로 전송됩니다. 실제 학생 개인정보는 넣지 마세요.</li>
            <li>실패해도 자동으로 다시 요청하지 않습니다.</li>
          </ul>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="h-5 w-5" checked={dontAsk} onChange={(e) => setDontAsk(e.target.checked)} />
            이 탭에서 이 실험실은 다시 묻지 않기
          </label>
        </div>
      )}
    </Dialog>
  );
  return { confirm, dialog };
}
