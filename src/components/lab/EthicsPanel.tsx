import { Scale } from 'lucide-react';
import type { LabId } from '../../config/models';
import { PRICING } from '../../config/pricing';
import { SOURCES } from '../../config/sources';
import { ExternalLink } from '../common/ui';
import { Accordion } from '../common/Accordion';

const LAB_ETHICS: Record<LabId, string[]> = {
  genie: [
    'AI가 만든 세계는 역사적·과학적 사실의 재현이 아닙니다. 학생에게 "상상으로 만든 장면"임을 먼저 알려 주세요.',
    '실존 인물·브랜드·저작권 캐릭터를 재현하려는 프롬프트는 사용하지 마세요(Google 정책상 차단될 수 있음).',
    '세계 생성 영상을 실제 기록처럼 편집·배포하지 마세요.',
  ],
  live: [
    '학생과 대화 전 "AI와 대화하고 있으며 음성이 Google로 전송된다"는 사실을 알리고 동의를 받으세요.',
    'AI 답변은 틀릴 수 있습니다. 중요한 지식은 교재·교수님 설명으로 확인하세요.',
    '카메라·화면 공유 중에는 학생 얼굴·개인정보·성적 화면이 비치지 않게 해 주세요.',
    '이 사이트는 음성 복제 기능을 제공하지 않습니다.',
  ],
  translate: [
    '통역 결과는 참고용입니다. 시험 안내·안전 공지 등 중요한 내용은 서면 번역을 함께 제공하세요.',
    '말하는 사람의 목소리를 흉내 내는 음성 복제를 쓰지 않도록 항상 프리셋 음성을 지정합니다.',
    '녹음·자막 저장 전 수강생에게 알리고 동의를 받으세요.',
  ],
  decision: [
    'AI 판단은 1차 참고 자료입니다. 최종 점수·성적은 반드시 교수님이 결정하며, 이 사이트는 성적을 자동 확정·발송하지 않습니다.',
    '실제 학생 이름·학번 등 개인정보를 넣지 말고, 가명·가상 자료로 실습하세요.',
    '높은 신뢰도도 틀릴 수 있습니다. 신뢰도가 낮거나 결과가 애매하면 직접 검토하세요.',
    '의료·간호·보건 사례는 가상 자료로만 실습하세요. 실제 진료·환자 판단에 사용하면 안 됩니다.',
  ],
};

/** 윤리·개인정보 안내 (각 실험실 하단) */
export function EthicsPanel({ lab }: { lab: LabId }) {
  const p = PRICING[lab];
  return (
    <Accordion title="윤리 · 개인정보 · 데이터 사용 안내" icon={<Scale aria-hidden className="h-5 w-5 text-gold-ink" />} className="mt-8">
      <ul className="list-disc space-y-2 pl-5">
        {LAB_ETHICS[lab].map((x) => (
          <li key={x}>{x}</li>
        ))}
        <li>
          {p.dataUseFree}. {p.dataUsePaid}. 민감한 자료는 무료 티어로 보내지 마세요.
        </li>
        <li>실시간 오디오·영상의 SynthID 워터마크 포함 여부는 공식 문서에서 확인하지 못했습니다(미확인).</li>
      </ul>
      <p className="mt-3 text-sm">
        자세한 내용: <ExternalLink href={SOURCES.terms}>Gemini API 추가 이용약관</ExternalLink>
      </p>
    </Accordion>
  );
}
