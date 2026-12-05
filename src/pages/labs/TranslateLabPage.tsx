import { LabShell } from '../../components/lab/LabShell';
import { Notice } from '../../components/common/ui';

export default function TranslateLabPage() {
  return (
    <LabShell lab="translate">
      {() => (
        <Notice tone="info" title="실험 화면 준비 중">
          이 실험실의 실행 화면은 다음 개발 단계에서 추가됩니다.
        </Notice>
      )}
    </LabShell>
  );
}
