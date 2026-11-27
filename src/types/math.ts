export type DivisionUnit =
  | 'basic_exact'
  | 'basic_remainder'
  | 'two_digit_vertical'
  | 'three_digit_vertical'
  | 'word_problem';

export type DifficultyLevel = 'basic' | 'standard' | 'challenge';

export type AnswerMode =
  | 'quotient_remainder' // Standard calculation or word problem asking for quotient and remainder
  | 'word_ceiling'       // Remainder requires adding +1 (e.g., at least how many boats/cars?)
  | 'word_floor';        // Remainder cannot form another full unit (e.g., at most how many boxes/pencils?)

export type ErrorType =
  | 'remainder_ge_divisor'
  | 'quotient_off_by_one'
  | 'zero_placeholder_missed'
  | 'multiplication_fact_error'
  | 'remainder_omitted_or_extra'
  | 'word_problem_remainder_logic'
  | 'place_value_alignment';

export interface DivisionQuestion {
  id: string;
  unit: DivisionUnit;
  difficulty: DifficultyLevel;
  dividend: number;
  divisor: number;
  quotient: number;
  remainder: number;
  answerMode: AnswerMode;
  /** For word_ceiling or word_floor, the final single numeric answer expected */
  expectedSingleAnswer?: number;
  /** Unit label for single answer or quotient (e.g. "輛", "盒", "顆") */
  quotientUnit?: string;
  /** Unit label for remainder (e.g. "人", "顆", "元") */
  remainderUnit?: string;
  /** Display prompt (for word problems or special instructions) */
  prompt?: string;
  /** Short skill focus label (e.g. "商個位補 0", "餘數進一法") */
  skillTag: string;
  /** Optional adaptive context explaining why this problem was generated */
  adaptiveStage?: 1 | 2 | 3;
  adaptiveTargetError?: ErrorType;
  adaptiveReason?: string;
}

export interface UserAnswerInput {
  quotient: string;
  remainder: string;
  singleAnswer?: string;
}

export interface GradingResult {
  isCorrect: boolean;
  errorType?: ErrorType;
  diagnosisTitle: string;
  diagnosisDetail: string;
  correctDisplay: string;
  userDisplay: string;
}

export interface LongDivisionStepRow {
  type: 'subtract' | 'remainder';
  /** Right-aligned column index (0-based in dividend string) where this number ends */
  endCol: number;
  value: number;
  /** Optional brought-down digit appended after remainder */
  broughtDownDigit?: number;
  /** Label of the place value being processed (百位, 十位, 個位) */
  placeLabel: string;
}

export interface SolutionStep {
  stepNumber: number;
  title: string;
  explanation: string;
  formula?: string;
  tip?: string;
  /** How many quotient digits are revealed at this step (index positions from left of dividend) */
  revealedQuotientCols: number[];
  /** Active dividend column index being focused */
  activeCol: number | null;
  /** How many work rows in the vertical layout to display up to this step */
  visibleRowCount: number;
  /** Highlight the final verification / word problem conclusion */
  stage: 'setup' | 'divide' | 'multiply' | 'subtract' | 'bring_down' | 'verify' | 'word_conclusion';
}

export interface LongDivisionWalkthrough {
  dividendStr: string;
  divisor: number;
  /** Array parallel to dividendStr; null where no quotient digit sits above */
  quotientCols: (number | null)[];
  workRows: LongDivisionStepRow[];
  steps: SolutionStep[];
  verificationFormula: string;
  remainderCheckFormula: string;
}

export interface AttemptRecord {
  id: string;
  questionId: string;
  unit: DivisionUnit;
  difficulty: DifficultyLevel;
  dividend: number;
  divisor: number;
  isCorrect: boolean;
  errorType?: ErrorType;
  timestamp: number;
}

export interface MistakeRecord {
  id: string;
  question: DivisionQuestion;
  userDisplay: string;
  correctDisplay: string;
  errorType: ErrorType;
  diagnosisDetail: string;
  wrongCount: number;
  lastWrongAt: number;
  mastered: boolean;
  masteredAt?: number;
}

export interface UnitMeta {
  id: DivisionUnit;
  label: string;
  shortLabel: string;
  description: string;
  gradeNote: string;
}

export interface ErrorTypeMeta {
  id: ErrorType;
  label: string;
  shortLabel: string;
  whyItHappens: string;
  remedyStrategy: string;
  checkRule: string;
}

export type AppSection =
  | 'concepts'
  | 'practice'
  | 'personalized'
  | 'bank'
  | 'analytics';

export interface ConceptFocusTarget {
  stage: 'sharing' | 'inverse' | 'checkpoint';
  dividend?: number;
  divisor?: number;
  checkpointId?: string;
  reasonLabel: string;
}
