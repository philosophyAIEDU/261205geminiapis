import { useId, useState } from 'react';
import { FileUp, Play, Square } from 'lucide-react';
import type { LabContext } from '../lab/LabShell';
import type { DecisionQuestion } from '../../types/decision';
import type { InputBlock } from '../../types/decisionApi';
import { useDecisionRun } from '../../hooks/useDecisionRun';
import { fileToBase64, type CallMode } from '../../services/decisionService';
import { BLOCK_LABEL, UPLOAD_LIMIT_BYTES, resolveMime } from '../../utils/mediaTypes';
import { friendly, type FriendlyError } from '../../utils/errorMapper';
import { QuestionEditor } from './QuestionEditor';
import { ResultView } from './ResultView';
import { ErrorNotice } from '../common/ErrorNotice';
import { Accordion } from '../common/Accordion';
import { Notice } from '../common/ui';

const FILE_QUESTIONS: DecisionQuestion[] = [
  {
    key: 'meets_requirements',
    label: '제출 요건 충족',
    type: 'noul',
    instructions: '이 자료가 아래 "과제 안내"에 적힌 제출 요건을 충족하는가?',
    trueDescription: '요구한 형식·구성 요소를 모두 갖춤',
    falseDescription: '요구한 구성 요소 중 빠진 것이 있음',
    reviewThreshold: 0.7,
  },
  {
    key: 'clarity',
    label: '전달 명확성',
    type: 'score',
    instructions: '자료가 핵심 내용을 얼마나 명확하게 전달하는가?',
    levels: ['핵심이 드러나지 않음', '핵심은 있으나 산만함', '핵심이 대체로 명확함', '핵심이 매우 명확하고 구조적임'],
    weight: 1,
    reviewThreshold: 0.7,
  },
];

export function FileTab({ ctx }: { ctx: LabContext }) {
  const id = useId();
  const [file, setFile] = useState<File | null>(null);
  const [fileErr, setFileErr] = useState<FriendlyError | null>(null);
  const [callMode, setCallMode] = useState<CallMode>('proxy');
  const [context, setContext] = useState('과제 안내: 실험 보고서 1쪽 요약(제목, 목적, 방법, 결과 그래프 1개, 결론 포함).');
  const [questions, setQuestions] = useState<DecisionQuestion[]>(() => structuredClone(FILE_QUESTIONS));
  const { state, run, cancel, dialog } = useDecisionRun(ctx.mode, ctx.apiKey);
  const limit = UPLOAD_LIMIT_BYTES[callMode];
  const info = file ? resolveMime(file.name, file.type) : null;

  const pick = (f: File | null) => {
    setFileErr(null);
    setFile(null);
    if (!f) return;
    const r = resolveMime(f.name, f.type);
    if (!r) return setFileErr(friendly('FILE_TYPE', f.type || 'unknown', '이미지·PDF·오디오·영상 중 공식 지원 형식만 사용할 수 있습니다.'));
    setFile(f);
  };

  const start = async () => {
    if (!file || !info) return;
    if (file.size > limit) {
      setFileErr(friendly('FILE_SIZE', `${file.size}B`, `현재 방식의 상한은 ${limit / 1024 / 1024}MB입니다.`));
      return;
    }
    if (ctx.mode === 'example') {
      await run(context || file.name, questions, { action: '파일 판단', exampleText: `${file.name}|${file.size}|${context}` });
      return;
    }
    const data = await fileToBase64(file);
    const blocks: InputBlock[] = [];
    if (context.trim()) blocks.push({ type: 'text', text: context.trim() + '\n' });
    if (info.block === 'document') blocks.push({ type: 'document', data, mime_type: 'application/pdf' });
    else blocks.push({ type: info.block, data, mime_type: info.mime } as InputBlock);
    await run(blocks, questions, { action: `${BLOCK_LABEL[info.block]} 파일 판단 (${(file.size / 1024 / 1024).toFixed(1)}MB)`, callMode });
  };

  return (
    <div className="space-y-5">
      <Notice tone="info" title="이미지·PDF·음성·영상도 판단할 수 있어요">
        발표 녹음, 실험 사진, 보고서 PDF 등을 기준에 따라 점검합니다. 실제 학생 얼굴·목소리·개인정보가 담긴 자료는 쓰지 말고 가상 자료로 실습하세요.
      </Notice>
      <fieldset className="flex flex-wrap gap-4">
        <legend className="label">전송 방식</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name={`${id}-mode`} className="h-5 w-5" checked={callMode === 'proxy'} onChange={() => setCallMode('proxy')} />
          사이트 서버 경유(기본, 최대 4MB)
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name={`${id}-mode`} className="h-5 w-5" checked={callMode === 'direct'} onChange={() => setCallMode('direct')} />
          브라우저에서 Google로 직접(최대 20MB)
        </label>
      </fieldset>
      {callMode === 'direct' && (
        <Notice tone="warn">
          직접 전송 방식에서는 API 키가 이 브라우저에서 Google 서버로 바로(HTTPS 헤더) 전달됩니다. 이 사이트 서버는 거치지 않으며, 키는 여전히 저장되지 않습니다.
        </Notice>
      )}
      <div>
        <label className="btn-secondary cursor-pointer">
          <FileUp aria-hidden className="h-4 w-4" /> 파일 고르기
          <input type="file" className="sr-only" accept="image/*,audio/*,video/*,application/pdf,.heic,.heif,.m4a,.flv,.3gp" onChange={(e) => pick(e.target.files?.[0] ?? null)} />
        </label>
        {file && info && (
          <p className="mt-2" role="status">
            {file.name} · {BLOCK_LABEL[info.block]} ({info.mime}) · {(file.size / 1024 / 1024).toFixed(2)}MB {file.size > limit && <strong className="text-danger">— 현재 방식 상한 초과</strong>}
          </p>
        )}
      </div>
      {fileErr && <ErrorNotice error={fileErr} />}
      <div>
        <label className="label" htmlFor={`${id}-ctx`}>
          함께 보낼 설명(선택)
        </label>
        <textarea id={`${id}-ctx`} className="input min-h-[80px]" value={context} onChange={(e) => setContext(e.target.value)} />
      </div>
      <Accordion title={`판단 기준 보기·수정 (${questions.length}개 질문)`}>
        <QuestionEditor value={questions} onChange={setQuestions} name="파일 판단 기준" />
      </Accordion>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" disabled={!file || state.status === 'running'} onClick={() => void start()}>
          <Play aria-hidden className="h-4 w-4" /> {ctx.mode === 'example' ? '예시 결과 보기' : '판단 실행'}
        </button>
        {state.status === 'running' && (
          <button type="button" className="btn-danger" onClick={cancel}>
            <Square aria-hidden className="h-4 w-4" /> 중지
          </button>
        )}
      </div>
      {state.status === 'error' && state.error && <ErrorNotice error={state.error} raw={state.raw} />}
      {state.status === 'done' && state.response && state.questions && (
        <ResultView questions={state.questions} response={state.response} raw={state.raw} elapsedMs={state.elapsedMs} example={!!state.example} />
      )}
      {dialog}
    </div>
  );
}
