/**
 * 실험실별 아이콘·색 조합 — Tailwind 가 찾을 수 있도록 클래스 문자열을 그대로 적어 둡니다.
 * 글자는 항상 *-ink(대비 4.5:1 이상), 배경은 *-soft, 장식은 원색을 씁니다.
 */
import { Globe2, Languages, MessagesSquare, Scale, type LucideIcon } from 'lucide-react';
import type { LabId } from '../../config/models';

export interface LabStyle {
  icon: LucideIcon;
  /** 진한 색 사각 타일(흰 아이콘) */
  tile: string;
  /** 연한 배경 + 진한 글자 */
  softText: string;
  /** 연한 배경만 */
  soft: string;
  /** 연한 그라데이션 머리 영역 */
  wash: string;
  /** 숫자·강조 글자 */
  ink: string;
  /** 진한 단색 배경(점·막대) */
  solid: string;
  /** 원색 테두리 */
  border: string;
}

export const LAB_STYLE: Record<LabId, LabStyle> = {
  genie: {
    icon: Globe2,
    tile: 'bg-genie-ink text-card',
    softText: 'bg-genie-soft text-genie-ink',
    soft: 'bg-genie-soft',
    wash: 'bg-gradient-to-br from-genie-soft via-genie-soft/60 to-card',
    ink: 'text-genie-ink',
    solid: 'bg-genie',
    border: 'border-genie/40',
  },
  live: {
    icon: MessagesSquare,
    tile: 'bg-live-ink text-card',
    softText: 'bg-live-soft text-live-ink',
    soft: 'bg-live-soft',
    wash: 'bg-gradient-to-br from-live-soft via-live-soft/60 to-card',
    ink: 'text-live-ink',
    solid: 'bg-live',
    border: 'border-live/40',
  },
  translate: {
    icon: Languages,
    tile: 'bg-translate-ink text-card',
    softText: 'bg-translate-soft text-translate-ink',
    soft: 'bg-translate-soft',
    wash: 'bg-gradient-to-br from-translate-soft via-translate-soft/60 to-card',
    ink: 'text-translate-ink',
    solid: 'bg-translate',
    border: 'border-translate/40',
  },
  decision: {
    icon: Scale,
    tile: 'bg-decision-ink text-card',
    softText: 'bg-decision-soft text-decision-ink',
    soft: 'bg-decision-soft',
    wash: 'bg-gradient-to-br from-decision-soft via-decision-soft/60 to-card',
    ink: 'text-decision-ink',
    solid: 'bg-decision',
    border: 'border-decision/40',
  },
};
