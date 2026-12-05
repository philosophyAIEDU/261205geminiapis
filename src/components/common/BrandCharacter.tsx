import { useState } from 'react';

/**
 * 공식 철학자 캐릭터 이미지(public/brand/philosopher.png).
 * 파일이 없으면 새 캐릭터를 만들지 않고 이니셜 원형 배지로 대체합니다.
 */
export function BrandCharacter({ size = 56, className = '' }: { size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        aria-label="필로소피 AI 교육"
        role="img"
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-ink font-bold text-gold ${className}`}
        style={{ width: size, height: size, fontSize: size * 0.36 }}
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
