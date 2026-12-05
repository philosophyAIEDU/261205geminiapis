/**
 * Decision 1 질문 템플릿 — 모두 교수님이 수정해 쓰는 출발점입니다.
 * 질문 키는 공식 규칙(영문·숫자·_·- 1~64자)을 따릅니다.
 */
import type { QuestionSet } from '../types/decision';

export const RUBRIC_TEMPLATE: QuestionSet = {
  version: 1,
  name: '논증형 에세이 루브릭(4수준)',
  questions: [
    {
      key: 'understanding',
      label: '주제 이해도',
      type: 'score',
      instructions: '과제 주제의 핵심 개념을 정확히 이해하고 설명했는가?',
      levels: [
        '핵심 개념을 잘못 이해했거나 언급하지 않음',
        '핵심 개념을 언급하지만 설명이 피상적이거나 일부 오류가 있음',
        '핵심 개념을 대체로 정확히 설명함',
        '핵심 개념을 정확히 설명하고 관련 개념과의 관계까지 제시함',
      ],
      weight: 30,
      reviewThreshold: 0.7,
    },
    {
      key: 'argument',
      label: '논리 전개',
      type: 'score',
      instructions: '주장 → 근거 → 결론의 흐름이 논리적으로 이어지는가?',
      levels: ['주장이 분명하지 않음', '주장은 있으나 근거와의 연결이 약함', '주장과 근거가 대체로 연결됨', '주장·근거·결론이 명확하고 반론까지 다룸'],
      weight: 40,
      reviewThreshold: 0.7,
    },
    {
      key: 'evidence',
      label: '근거 활용',
      type: 'score',
      instructions: '구체적인 사례·자료·인용을 근거로 활용했는가?',
      levels: ['근거가 없음', '일반적인 서술만 있음', '구체적 근거가 1~2개 있음', '다양하고 적절한 근거를 출처와 함께 제시함'],
      weight: 30,
      reviewThreshold: 0.7,
    },
    {
      key: 'has_counterargument',
      label: '반론 검토 여부',
      type: 'noul',
      instructions: '글쓴이가 자신의 주장에 대한 반론을 직접 언급하고 검토했는가?',
      trueDescription: '반론을 명시적으로 제시하고 그에 답함',
      falseDescription: '반론을 언급하지 않았거나 한 문장으로만 지나감',
      reviewThreshold: 0.7,
    },
  ],
};

export const RESEARCH_TEMPLATE: QuestionSet = {
  version: 1,
  name: '연구 자료 분류',
  questions: [
    {
      key: 'method',
      label: '연구 방법',
      type: 'choice',
      instructions: '이 연구 초록이 주로 사용한 연구 방법은 무엇인가?',
      options: [
        { id: 'experiment', description: '실험·준실험 설계(처치 집단과 비교 집단)' },
        { id: 'survey', description: '설문 조사·통계 분석' },
        { id: 'qualitative', description: '면담·관찰·사례 연구 등 질적 연구' },
        { id: 'review', description: '문헌 고찰·메타 분석' },
        { id: 'mixed', description: '양적·질적 방법을 함께 사용한 혼합 연구' },
      ],
      reviewThreshold: 0.6,
    },
    {
      key: 'education_level',
      label: '대상 학교급',
      type: 'choice',
      instructions: '연구 대상의 학교급은?',
      options: [
        { id: 'elementary', description: '초등학교' },
        { id: 'secondary', description: '중·고등학교' },
        { id: 'higher_ed', description: '대학·대학원' },
        { id: 'adult', description: '성인·평생교육' },
        { id: 'not_stated', description: '명시되지 않음' },
      ],
      reviewThreshold: 0.6,
    },
    {
      key: 'uses_ai',
      label: 'AI 활용 연구',
      type: 'noul',
      instructions: '이 연구가 인공지능(AI) 도구의 교육적 활용을 직접 다루는가?',
      reviewThreshold: 0.7,
    },
  ],
};

export const QUESTION_TEMPLATE: QuestionSet = {
  version: 1,
  name: '학생 질문 분류',
  questions: [
    {
      key: 'topic',
      label: '질문 유형',
      type: 'choice',
      instructions: '학생이 보낸 질문은 어떤 유형인가?',
      options: [
        { id: 'admin', description: '과제 마감·제출 방법·성적 등 행정 문의' },
        { id: 'concept', description: '수업 개념에 대한 이해 질문' },
        { id: 'assignment', description: '과제 수행 방법에 대한 질문' },
        { id: 'tech', description: 'LMS·프로그램 등 기술 문제' },
        { id: 'other', description: '위 어디에도 해당하지 않음' },
      ],
      reviewThreshold: 0.6,
    },
    {
      key: 'urgent',
      label: '긴급 여부',
      type: 'noul',
      instructions: '오늘 안에 교수자가 답해야 할 만큼 긴급한 질문인가?',
      trueDescription: '마감 임박, 제출 불가, 건강·안전 관련 등',
      falseDescription: '일반 문의',
      reviewThreshold: 0.7,
    },
  ],
};

export const SURVEY_TEMPLATE: QuestionSet = {
  version: 1,
  name: '강의 설문 주관식 분류',
  questions: [
    {
      key: 'sentiment',
      label: '전반적 태도',
      type: 'score',
      instructions: '응답자의 강의에 대한 전반적 태도는?',
      levels: ['매우 부정적', '다소 부정적', '중립', '다소 긍정적', '매우 긍정적'],
      reviewThreshold: 0.6,
    },
    {
      key: 'theme',
      label: '주요 주제',
      type: 'choice',
      instructions: '응답이 주로 다루는 주제는?',
      options: [
        { id: 'assessment', description: '과제·시험·평가 방식' },
        { id: 'content', description: '강의 내용·난이도' },
        { id: 'delivery', description: '강의 진행 방식·속도·설명' },
        { id: 'interaction', description: '질문·토론·소통' },
        { id: 'other', description: '기타' },
      ],
      reviewThreshold: 0.6,
    },
    {
      key: 'actionable',
      label: '개선 제안 포함',
      type: 'noul',
      instructions: '응답에 구체적인 개선 제안이 들어 있는가?',
      reviewThreshold: 0.7,
    },
  ],
};

export const CRITERIA_TEMPLATES: QuestionSet[] = [RUBRIC_TEMPLATE, RESEARCH_TEMPLATE, QUESTION_TEMPLATE, SURVEY_TEMPLATE];
