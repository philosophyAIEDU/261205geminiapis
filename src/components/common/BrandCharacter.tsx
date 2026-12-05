import { useState } from 'react';

/**
 * 공식 철학자 캐릭터 이미지(public/brand/philosopher.png).
 * 파일이 없으면 새 캐릭터를 만들지 않고 이니셜 모노그램(PA)으로 대체합니다.
 */
export function BrandCharacter({ size = 56, className = '' }: { size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        aria-label="필로소피 AI 교육"
        role="img"
        className={`inline-flex shrink-0 items-center justify-center rounded-[22%] bg-night font-bold tracking-tight text-gold ring-1 ring-inset ring-gold/30 ${className}`}
        style={{ width: size, height: size, fontSize: size * 0.38 }}
      >
        PA
      </span>
    );
  }
  return (
    <img
      src="/brand/philosopher.png"
      alt="필로소피 AI 교육 철학자 캐릭터"
      width={size}
      height={size}
      className={`shrink-0 rounded-full object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  );
}
