export type SectionId =
  | 'party-constitution'
  | 'party-history'
  | 'league-basics'
  | 'long-march'
  | 'plenum'

export type QuestionType = 'fill' | 'single' | 'multiple' | 'short' | 'essay'

export type QuestionSource = 'tju' | 'ccnu' | 'class'

export interface Section {
  id: SectionId
  name: string
  short: string
  color: string
  questionCount: number
}

export interface LectureInfo {
  number: string
  topic: string
  teacher: string
  position: string
  note: string
}

export interface KnowledgeCard {
  id: string
  section: SectionId
  title: string
  tags: string[]
  content: string
  examTips: string
  lecture: LectureInfo | null
}

export interface Option {
  key: string
  text: string
}

interface BaseQuestion {
  id: string
  section: SectionId
  type: QuestionType
  stem: string
  explanation: string
  source: QuestionSource
  difficulty: number
}

export interface FillQuestion extends BaseQuestion {
  type: 'fill'
  blanks: string[][]
}

export interface SingleQuestion extends BaseQuestion {
  type: 'single'
  options: Option[]
  answer: string[]
}

export interface MultipleQuestion extends BaseQuestion {
  type: 'multiple'
  options: Option[]
  answer: string[]
}

export interface ShortQuestion extends BaseQuestion {
  type: 'short'
  referenceAnswer: string
  keyPoints: string[]
}

export interface EssayQuestion extends BaseQuestion {
  type: 'essay'
  referenceAnswer: string
  outline: string[]
  scoringPoints: string[]
}

export type Question =
  | FillQuestion
  | SingleQuestion
  | MultipleQuestion
  | ShortQuestion
  | EssayQuestion

export interface QuestionRecord {
  seen: boolean
  firstCorrect?: boolean
  wrong: boolean
  favorite: boolean
}

export interface Settings {
  shuffleOptions: boolean
  randomOrder: boolean
}

export interface StoreData {
  version: 1
  selectedSections: SectionId[]
  selectedTypes: QuestionType[]
  records: Record<string, QuestionRecord>
  drafts: Record<string, string>
  settings: Settings
}

export type PracticeMode = 'all' | 'unseen' | 'wrong' | 'favorite'

export const ALL_TYPES: QuestionType[] = ['fill', 'single', 'multiple', 'short', 'essay']

export const TYPE_LABELS: Record<QuestionType, string> = {
  fill: '填空题',
  single: '单选题',
  multiple: '多选题',
  short: '客观简答题',
  essay: '主观论述题',
}

export const SOURCE_LABELS: Record<QuestionSource, string> = {
  tju: '样卷题库（TJU）',
  ccnu: '样卷题库（CCNU）',
  class: '课堂讲义补充',
}
