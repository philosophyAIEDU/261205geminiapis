import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LabShell } from '../../components/lab/LabShell';
import { Tabs } from '../../components/common/Tabs';
import { TextJudgeTab } from '../../components/decision/TextJudgeTab';
import { CsvTab } from '../../components/decision/CsvTab';
import { FileTab } from '../../components/decision/FileTab';
import { QUESTION_TEMPLATE, RESEARCH_TEMPLATE, RUBRIC_TEMPLATE } from '../../data/decisionTemplates';
import { SAMPLE_ABSTRACTS, SAMPLE_ASSIGNMENTS, SAMPLE_QUESTIONS } from '../../data/sampleAssignments';
import { Notice } from '../../components/common/ui';

const TABS = [
  { id: 'rubric', label: 'A. 과제 평가 보조' },
  { id: 'research', label: 'B. 연구 자료 분류' },
  { id: 'questions', label: 'C. 학생 질문 분류' },
  { id: 'csv', label: 'D. CSV 대량 분류' },
  { id: 'file', label: 'E. 파일(이미지·PDF·음성·영상)' },
  { id: 'custom', label: 'F. 나만의 기준 만들기' },
];

const TAB_HELP: Record<string, string> = {
  rubric: '루브릭(평가 수준표)을 기준으로 가상 과제를 1차 점검합니다. 같은 주제의 수준이 다른 가상 과제 3편으로 결과 차이를 비교해 보세요.',
  research: '연구 초록을 연구 방법·대상 학교급·AI 활용 여부로 분류합니다.',
  questions: '학생 문의를 유형과 긴급도로 분류해, 먼저 답할 질문을 고릅니다.',
  csv: '설문 주관식 응답처럼 여러 줄의 자료를 한 줄씩 따로 판단하고, 결과 분포를 그래프로 봅니다.',
  file: '보고서 PDF, 실험 사진, 발표 녹음 같은 파일을 기준에 따라 점검합니다.',
  custom: '빈 기준에서 시작해 교수님만의 질문을 만들고, JSON으로 저장·공유합니다.',
};

export default function DecisionLabPage() {
  const loc = useLocation();
  const preset = (loc.state as { decisionTab?: string } | null)?.decisionTab;
  const [tab, setTab] = useState(TABS.some((t) => t.id === preset) ? (preset as string) : 'rubric');

  return (
    <LabShell
      lab="decision"
      extraNotice={
        <Notice tone="warn" className="mb-4" title="AI 판단은 참고 자료입니다">
          Decision 1은 확률만 돌려주며 판단 이유를 쓰지 않습니다. 최종 점수·성적은 교수님이 결정하고, 이 사이트는 성적을 자동 확정·전송하지 않습니다.
        </Notice>
      }
    >
      {(ctx) => (
        <Tabs items={TABS} value={tab} onChange={setTab} label="Decision 1 실습 종류">
          <p className="mb-4 text-muted">{TAB_HELP[tab]}</p>
          {tab === 'rubric' && (
            <TextJudgeTab key="rubric" ctx={ctx} template={RUBRIC_TEMPLATE} samples={SAMPLE_ASSIGNMENTS} inputLabel="판단할 과제 글(가상)" action="과제 1건 루브릭 판단" showFinalScore />
          )}
          {tab === 'research' && <TextJudgeTab key="research" ctx={ctx} template={RESEARCH_TEMPLATE} samples={SAMPLE_ABSTRACTS} inputLabel="연구 초록" action="연구 초록 1건 분류" />}
          {tab === 'questions' && <TextJudgeTab key="questions" ctx={ctx} template={QUESTION_TEMPLATE} samples={SAMPLE_QUESTIONS} inputLabel="학생 질문(가상)" action="학생 질문 1건 분류" />}
          {tab === 'csv' && <CsvTab ctx={ctx} />}
          {tab === 'file' && <FileTab ctx={ctx} />}
          {tab === 'custom' && (
            <TextJudgeTab
              key="custom"
              ctx={ctx}
              template={{ version: 1, name: '나만의 기준', questions: [{ key: 'q1', label: '새 질문 1', type: 'noul', instructions: '이 글이 수업 주제와 관련이 있는가?', reviewThreshold: 0.7 }] }}
              samples={[]}
              inputLabel="판단할 자료(글)"
              action="나만의 기준으로 판단"
            />
          )}
        </Tabs>
      )}
    </LabShell>
  );
}
