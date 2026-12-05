import type { LabId } from '../../config/models';
import { LAB_STYLE } from './labStyle';

/** 실험실 아이콘 타일 (장식용, 스크린리더에서 숨김) */
export function LabIcon({ lab, size = 'md' }: { lab: LabId; size?: 'sm' | 'md' | 'lg' }) {
  const s = LAB_STYLE[lab];
  const Icon = s.icon;
  const box = size === 'lg' ? 'h-14 w-14 rounded-xl' : size === 'sm' ? 'h-8 w-8 rounded-md' : 'h-11 w-11 rounded-lg';
  const ic = size === 'lg' ? 'h-7 w-7' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center shadow-soft ${box} ${s.tile}`}>
      <Icon className={ic} />
    </span>
  );
}
