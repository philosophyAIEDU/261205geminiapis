/**
 * Gemini 4 Live Translate 공식 지원 언어 (BCP-47)
 * 출처: https://aistudio.google.com/docs/live-api/live-translate#supported-languages (2026-12-05 확인)
 * - 원본 언어는 모델이 자동 감지합니다(별도 설정 필드 없음).
 * - 중국어는 간체(zh-Hans)·번체(zh-Hant)가 구분됩니다.
 * - 노르웨이어는 공식 표에 no, nb 두 코드가 있으며 여기서는 no 를 사용합니다.
 */
export interface Language {
  code: string;
  en: string;
  ko: string;
}

export const TRANSLATE_LANGUAGES: Language[] = [
  { code: 'af', en: 'Afrikaans', ko: 'Afrikaans' },
  { code: 'ak', en: 'Akan', ko: 'Akan' },
  { code: 'sq', en: 'Albanian', ko: 'Albanian' },
  { code: 'am', en: 'Amharic', ko: 'Amharic' },
  { code: 'hy', en: 'Armenian', ko: 'Armenian' },
  { code: 'az', en: 'Azerbaijani', ko: 'Azerbaijani' },
  { code: 'eu', en: 'Basque', ko: 'Basque' },
  { code: 'be', en: 'Belarusian', ko: 'Belarusian' },
  { code: 'bg', en: 'Bulgarian', ko: 'Bulgarian' },
  { code: 'ca', en: 'Catalan', ko: 'Catalan' },
  { code: 'hr', en: 'Croatian', ko: 'Croatian' },
  { code: 'et', en: 'Estonian', ko: 'Estonian' },
  { code: 'gl', en: 'Galician', ko: 'Galician' },
  { code: 'ka', en: 'Georgian', ko: 'Georgian' },
  { code: 'gu', en: 'Gujarati', ko: 'Gujarati' },
  { code: 'ha', en: 'Hausa', ko: 'Hausa' },
  { code: 'is', en: 'Icelandic', ko: 'Icelandic' },
  { code: 'jv', en: 'Javanese', ko: 'Javanese' },
  { code: 'kn', en: 'Kannada', ko: 'Kannada' },
  { code: 'rw', en: 'Kinyarwanda', ko: 'Kinyarwanda' },
  { code: 'lv', en: 'Latvian', ko: 'Latvian' },
  { code: 'lt', en: 'Lithuanian', ko: 'Lithuanian' },
  { code: 'mk', en: 'Macedonian', ko: 'Macedonian' },
  { code: 'ml', en: 'Malayalam', ko: 'Malayalam' },
  { code: 'mr', en: 'Marathi', ko: 'Marathi' },
  { code: 'pa', en: 'Punjabi', ko: 'Punjabi' },
  { code: 'sr', en: 'Serbian', ko: 'Serbian' },
  { code: 'sd', en: 'Sindhi', ko: 'Sindhi' },
  { code: 'si', en: 'Sinhala', ko: 'Sinhala' },
  { code: 'sk', en: 'Slovak', ko: 'Slovak' },
  { code: 'sl', en: 'Slovenian', ko: 'Slovenian' },
  { code: 'su', en: 'Sundanese', ko: 'Sundanese' },
  { code: 'te', en: 'Telugu', ko: 'Telugu' },
  { code: 'zu', en: 'Zulu', ko: 'Zulu' },
  { code: 'el', en: 'Greek', ko: '그리스어' },
  { code: 'nl', en: 'Dutch', ko: '네덜란드어' },
  { code: 'ne', en: 'Nepali', ko: '네팔어' },
  { code: 'no', en: 'Norwegian', ko: '노르웨이어' },
  { code: 'da', en: 'Danish', ko: '덴마크어' },
  { code: 'de', en: 'German', ko: '독일어' },
  { code: 'lo', en: 'Lao', ko: '라오어' },
  { code: 'ru', en: 'Russian', ko: '러시아어' },
  { code: 'ro', en: 'Romanian', ko: '루마니아어' },
  { code: 'ms', en: 'Malay', ko: '말레이어' },
  { code: 'mn', en: 'Mongolian', ko: '몽골어' },
  { code: 'my', en: 'Burmese (Myanmar)', ko: '미얀마어' },
  { code: 'vi', en: 'Vietnamese', ko: '베트남어' },
  { code: 'bn', en: 'Bengali', ko: '벵골어' },
  { code: 'sw', en: 'Swahili', ko: '스와힐리어' },
  { code: 'sv', en: 'Swedish', ko: '스웨덴어' },
  { code: 'es', en: 'Spanish', ko: '스페인어' },
  { code: 'ar', en: 'Arabic', ko: '아랍어' },
  { code: 'en', en: 'English', ko: '영어' },
  { code: 'ur', en: 'Urdu', ko: '우르두어' },
  { code: 'uz', en: 'Uzbek', ko: '우즈베크어' },
  { code: 'uk', en: 'Ukrainian', ko: '우크라이나어' },
  { code: 'it', en: 'Italian', ko: '이탈리아어' },
  { code: 'id', en: 'Indonesian', ko: '인도네시아어' },
  { code: 'ja', en: 'Japanese', ko: '일본어' },
  { code: 'zh-Hans', en: 'Chinese (Simplified)', ko: '중국어(간체)' },
  { code: 'zh-Hant', en: 'Chinese (Traditional)', ko: '중국어(번체)' },
  { code: 'cs', en: 'Czech', ko: '체코어' },
  { code: 'kk', en: 'Kazakh', ko: '카자흐어' },
  { code: 'km', en: 'Khmer', ko: '크메르어' },
  { code: 'ta', en: 'Tamil', ko: '타밀어' },
  { code: 'th', en: 'Thai', ko: '태국어' },
  { code: 'tr', en: 'Turkish', ko: '터키어' },
  { code: 'fa', en: 'Persian', ko: '페르시아어' },
  { code: 'pt-BR', en: 'Portuguese (Brazil)', ko: '포르투갈어(브라질)' },
  { code: 'pt-PT', en: 'Portuguese (Portugal)', ko: '포르투갈어(포르투갈)' },
  { code: 'pl', en: 'Polish', ko: '폴란드어' },
  { code: 'fr', en: 'French', ko: '프랑스어' },
  { code: 'fi', en: 'Finnish', ko: '핀란드어' },
  { code: 'fil', en: 'Filipino', ko: '필리핀어' },
  { code: 'ko', en: 'Korean', ko: '한국어' },
  { code: 'hu', en: 'Hungarian', ko: '헝가리어' },
  { code: 'he', en: 'Hebrew', ko: '히브리어' },
  { code: 'hi', en: 'Hindi', ko: '힌디어' },
];

/** 화면 상단에 먼저 보여 줄 언어 */
export const PRIORITY_LANGUAGE_CODES = ['ko', 'en', 'zh-Hans', 'zh-Hant', 'ja', 'vi'] as const;

export const findLanguage = (code: string): Language | undefined =>
  TRANSLATE_LANGUAGES.find((l) => l.code === code);

export const languageLabel = (code: string): string => {
  const l = findLanguage(code);
  return l ? `${l.ko} (${l.code})` : code;
};

export function searchLanguages(query: string): Language[] {
  const q = query.trim().toLowerCase();
  if (!q) return TRANSLATE_LANGUAGES;
  return TRANSLATE_LANGUAGES.filter(
    (l) => l.ko.toLowerCase().includes(q) || l.en.toLowerCase().includes(q) || l.code.toLowerCase().includes(q),
  );
}
