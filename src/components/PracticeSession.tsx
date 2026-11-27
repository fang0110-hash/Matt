import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Grid3x3,
  PenTool,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  ERROR_TYPE_METADATA,
  UNIT_METADATA,
  gradeAnswer,
} from '../engine/divisionEngine';
import {
  ConceptFocusTarget,
  DivisionQuestion,
  GradingResult,
  UserAnswerInput,
} from '../types/math';
import { MascotImage } from './MascotImage';
import { ScratchpadCanvas } from './ScratchpadCanvas';
import { StepByStepTutorial } from './StepByStepTutorial';
import { TouchKeypad } from './TouchKeypad';
import { WrongAnswerModal } from './WrongAnswerModal';

interface SessionAnswerLog {
  question: DivisionQuestion;
  result: GradingResult;
}

interface PracticeSessionProps {
  title: string;
  subtitle?: string;
  questions: DivisionQuestion[];
  onRecordAttempt: (question: DivisionQuestion, result: GradingResult) => void;
  onExit: () => void;
  onRestart?: () => void;
  onGoPersonalized?: () => void;
  onGoAnalytics?: () => void;
  onGoToConceptLab?: (target: ConceptFocusTarget) => void;
}

const DIFFICULTY_LABEL = {
  basic: '基礎',
  standard: '標準',
  challenge: '挑戰',
};

export function PracticeSession({
  title,
  subtitle,
  questions,
  onRecordAttempt,
  onExit,
  onRestart,
  onGoPersonalized,
  onGoAnalytics,
  onGoToConceptLab,
}: PracticeSessionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [quotientVal, setQuotientVal] = useState('');
  const [remainderVal, setRemainderVal] = useState('');
  const [singleVal, setSingleVal] = useState('');
  const [activeField, setActiveField] = useState<'quotient' | 'remainder' | 'single'>('quotient');

  const [gradedResult, setGradedResult] = useState<GradingResult | null>(null);
  const [lastSubmittedInput, setLastSubmittedInput] = useState<UserAnswerInput>({
    quotient: '',
    remainder: '',
    singleAnswer: '',
  });
  const [showWrongModal, setShowWrongModal] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showMultHelper, setShowMultHelper] = useState(false);
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [logs, setLogs] = useState<SessionAnswerLog[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [expandedSummaryId, setExpandedSummaryId] = useState<string | null>(null);

  const question = questions[currentIndex];
  const isSingleAnswerWord =
    question?.answerMode === 'word_ceiling' ||
    question?.answerMode === 'word_floor';

  useEffect(() => {
    setQuotientVal('');
    setRemainderVal('');
    setSingleVal('');
    setActiveField(isSingleAnswerWord ? 'single' : 'quotient');
    setGradedResult(null);
    setShowWrongModal(false);
    setShowTutorial(false);
    setShowMultHelper(false);
  }, [currentIndex, questions, isSingleAnswerWord]);

  const handleSubmit = useCallback(() => {
    if (!question || gradedResult) return;

    const input: UserAnswerInput = isSingleAnswerWord
      ? { quotient: '', remainder: '', singleAnswer: singleVal }
      : { quotient: quotientVal, remainder: remainderVal };

    if (isSingleAnswerWord && singleVal.trim() === '') return;
    if (!isSingleAnswerWord && quotientVal.trim() === '') return;

    const result = gradeAnswer(question, input);
    setLastSubmittedInput(input);
    setGradedResult(result);
    setLogs((prev) => [...prev, { question, result }]);
    onRecordAttempt(question, result);

    if (!result.isCorrect) {
      setShowTutorial(true);
      setShowWrongModal(true);
    }
  }, [
    question,
    gradedResult,
    isSingleAnswerWord,
    singleVal,
    quotientVal,
    remainderVal,
    onRecordAttempt,
  ]);

  const appendDigit = useCallback(
    (d: string) => {
      if (gradedResult) return;
      if (activeField === 'single') {
        setSingleVal((prev) => (prev.length < 4 ? prev + d : prev));
      } else if (activeField === 'quotient') {
        setQuotientVal((prev) => (prev.length < 4 ? prev + d : prev));
      } else {
        setRemainderVal((prev) => (prev.length < 3 ? prev + d : prev));
      }
    },
    [activeField, gradedResult]
  );

  const handleBackspace = useCallback(() => {
    if (gradedResult) return;
    if (activeField === 'single') {
      setSingleVal((prev) => prev.slice(0, -1));
    } else if (activeField === 'quotient') {
      setQuotientVal((prev) => prev.slice(0, -1));
    } else {
      setRemainderVal((prev) => prev.slice(0, -1));
    }
  }, [activeField, gradedResult]);

  const handleClearField = useCallback(() => {
    if (gradedResult) return;
    if (activeField === 'single') {
      setSingleVal('');
    } else if (activeField === 'quotient') {
      setQuotientVal('');
    } else {
      setRemainderVal('');
    }
  }, [activeField, gradedResult]);

  // Support physical keyboard smoothly alongside touch keypad!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isFinished) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Tab' && !isSingleAnswerWord && !gradedResult) {
        e.preventDefault();
        setActiveField((prev) => (prev === 'quotient' ? 'remainder' : 'quotient'));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (showWrongModal) {
          setShowWrongModal(false);
          return;
        }
        if (gradedResult) {
          if (currentIndex < questions.length - 1) {
            setCurrentIndex((prev) => prev + 1);
          } else {
            setIsFinished(true);
          }
        } else {
          handleSubmit();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isFinished,
    appendDigit,
    handleBackspace,
    isSingleAnswerWord,
    gradedResult,
    showWrongModal,
    handleSubmit,
    currentIndex,
    questions.length,
  ]);

  if (!question) {
    return (
      <div className="sketch-card p-8 text-center space-y-4">
        <p className="text-sm font-bold text-[#6B5B4E]">目前沒有可練習的題目。</p>
        <button
          type="button"
          onClick={onExit}
          className="px-5 py-2.5 rounded-xl sketch-btn-primary text-sm font-bold"
        >
          返回設定
        </button>
      </div>
    );
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsFinished(true);
    }
  };

  // ==================== SUMMARY SCREEN ====================
  if (isFinished) {
    const correctCount = logs.filter((l) => l.result.isCorrect).length;
    const totalCount = logs.length;
    const accuracy =
      totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const missedLogs = logs.filter((l) => !l.result.isCorrect);

    return (
      <div className="space-y-6">
        <div className="sketch-card p-5 sm:p-7">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b-2 border-dashed border-[#E5D8C3]">
            <div className="flex items-center gap-4">
              <MascotImage
                variant={accuracy >= 70 ? 'celebrate' : 'owl'}
                size="md"
              />
              <div>
                <p className="text-xs font-bold text-[#2589D8] mb-1">
                  批改完成 · {title}
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-[#2D231B]">
                  {accuracy >= 90
                    ? '太厲害了！你是除法小達人！'
                    : accuracy >= 70
                      ? '很棒喔！把錯題步驟看熟就滿分了！'
                      : '完成練習了！小熊老師已幫你整理弱點。'}
                </h2>
                <p className="text-xs sm:text-sm text-[#6B5B4E] mt-1">
                  所有答錯的題目皆已自動存進「錯題與分析」。
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 shrink-0 bg-[#FFF9EB] border-2 border-[#3E3228] rounded-2xl p-4">
              <div className="text-center px-2">
                <div className="text-xs font-bold text-[#6B5B4E]">答對題數</div>
                <div className="text-2xl sm:text-3xl font-black text-[#2D231B] math-num">
                  {correctCount}
                  <span className="text-sm font-bold text-[#9A8978]">
                    /{totalCount}
                  </span>
                </div>
              </div>
              <div className="text-center px-2 border-l-2 border-dashed border-[#D9CBB8]">
                <div className="text-xs font-bold text-[#6B5B4E]">正確率</div>
                <div
                  className={`text-2xl sm:text-3xl font-black math-num ${
                    accuracy >= 80
                      ? 'text-[#1F9D63]'
                      : accuracy >= 60
                        ? 'text-[#D9820B]'
                        : 'text-[#D94E41]'
                  }`}
                >
                  {accuracy}%
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-5">
            {missedLogs.length > 0 && onGoPersonalized && (
              <button
                type="button"
                onClick={onGoPersonalized}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl sketch-btn-primary text-sm font-bold whitespace-nowrap"
              >
                生成個人化補強練習
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            {onRestart && (
              <button
                type="button"
                onClick={() => {
                  setCurrentIndex(0);
                  setLogs([]);
                  setIsFinished(false);
                  onRestart();
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl sketch-btn-warm text-sm font-bold whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                再練一組新題目
              </button>
            )}
            {onGoAnalytics && (
              <button
                type="button"
                onClick={onGoAnalytics}
                className="px-4 py-3 rounded-xl sketch-btn-secondary text-sm font-bold whitespace-nowrap"
              >
                查看錯題分析
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="min-h-[44px] px-3 py-2 text-sm font-bold text-[#6B5B4E] hover:text-[#2D231B] whitespace-nowrap"
            >
              返回選單
            </button>
          </div>
        </div>

        {/* Review List */}
        <div className="sketch-card overflow-hidden">
          <div className="px-5 py-4 border-b-2 border-[#3E3228] bg-[#FFF4D6] flex items-center justify-between">
            <h3 className="text-sm font-black text-[#2D231B]">
              作答批改明細（共 {totalCount} 題）
            </h3>
            <span className="text-xs font-medium text-[#6B5B4E]">
              點「步驟教學」看完整直式
            </span>
          </div>

          <div className="divide-y-2 divide-[#EFE5D4]">
            {logs.map((entry, idx) => {
              const q = entry.question;
              const r = entry.result;
              const isOpen = expandedSummaryId === `${q.id}-${idx}`;
              return (
                <div key={`${q.id}-${idx}`} className="p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#6B5B4E]">
                        <span className="math-num text-[#2D231B]">
                          第 {idx + 1} 題
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{UNIT_METADATA[q.unit].shortLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{q.skillTag}</span>
                      </div>
                      <p className="text-base font-black text-[#2D231B]">
                        {q.prompt ? (
                          q.prompt
                        ) : (
                          <span className="math-num text-xl">
                            {q.dividend} ÷ {q.divisor} = ?
                          </span>
                        )}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold pt-0.5">
                        <span
                          className={`inline-flex items-center gap-1 ${
                            r.isCorrect ? 'text-[#1F9D63]' : 'text-[#D94E41]'
                          }`}
                        >
                          {r.isCorrect ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          {r.isCorrect ? '答對' : '答錯'}
                        </span>
                        <span className="text-[#6B5B4E]">
                          你的答案：
                          <span className="math-num text-[#2D231B]">
                            {r.userDisplay}
                          </span>
                        </span>
                        <span className="text-[#6B5B4E]">
                          正確答案：
                          <span className="math-num text-[#177A4C]">
                            {r.correctDisplay}
                          </span>
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSummaryId(isOpen ? null : `${q.id}-${idx}`)
                      }
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl sketch-btn-secondary text-xs font-bold self-start sm:self-center whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-4 h-4 text-[#2589D8]" />
                      {isOpen ? '收合教學' : '步驟教學'}
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {isOpen && <StepByStepTutorial question={q} compact />}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ==================== ACTIVE QUESTION WORKSPACE ====================
  const progressPct = Math.round(
    ((currentIndex + (gradedResult ? 1 : 0)) / questions.length) * 100
  );

  const activeFieldLabel = isSingleAnswerWord
    ? `答案（${question.quotientUnit ?? '數字'}）`
    : activeField === 'quotient'
      ? `商${question.quotientUnit ? `（${question.quotientUnit}）` : ''}`
      : `餘數${question.remainderUnit ? `（${question.remainderUnit}）` : ''}`;

  const submitDisabled = isSingleAnswerWord
    ? singleVal.trim() === ''
    : quotientVal.trim() === '';

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Compact Session Progress Header */}
      <div className="sketch-card px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold text-[#6B5B4E]">
            <span className="text-[#2D231B] truncate">{title}</span>
            {subtitle && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{subtitle}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex-1 max-w-xs h-3 bg-[#F4EAD8] border-2 border-[#3E3228] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2589D8] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-xs font-black text-[#2D231B] math-num shrink-0">
              {currentIndex + 1} / {questions.length}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="min-h-[40px] px-3 py-1.5 rounded-xl border-2 border-[#DDD0BC] hover:border-[#3E3228] text-xs font-bold text-[#6B5B4E] hover:text-[#2D231B] whitespace-nowrap shrink-0"
        >
          返回
        </button>
      </div>

      {/* Main Split Workspace: Question + Scratchpad on Left/Top, Touch Keypad on Right/Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left/Top: Question Card & Tools (7 cols when answering, 12 cols when graded) */}
        <div
          className={`${
            gradedResult ? 'lg:col-span-12' : 'lg:col-span-7'
          } sketch-card p-5 sm:p-6 space-y-5`}
        >
          {/* Question Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#6B5B4E] pb-3.5 border-b-2 border-dashed border-[#E5D8C3]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#2D231B]">
                {UNIT_METADATA[question.unit].shortLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>難度：{DIFFICULTY_LABEL[question.difficulty]}</span>
              <span aria-hidden="true">·</span>
              <span>{question.skillTag}</span>
            </div>
            {question.adaptiveReason && (
              <span className="text-[#2589D8]">{question.adaptiveReason}</span>
            )}
          </div>

          {/* Question Prompt / Big Equation */}
          <div>
            {question.prompt ? (
              <div className="space-y-2.5">
                <p className="text-lg sm:text-xl font-black text-[#2D231B] leading-relaxed">
                  {question.prompt}
                </p>
                <p className="text-xs font-medium text-[#7D6B5D]">
                  提示：先列式計算商和餘數，再看題目問的單位決定怎麼處理餘數。
                </p>
              </div>
            ) : (
              <div className="py-1">
                <div className="text-4xl sm:text-5xl font-black text-[#2D231B] math-num tracking-tight">
                  {question.dividend} ÷ {question.divisor} = ?
                </div>
                <p className="text-xs font-medium text-[#7D6B5D] mt-2">
                  點選下方「商」或「餘數」方格，再用數字鍵作答（整除時餘數可留空或填 0）
                </p>
              </div>
            )}
          </div>

          {/* Tappable Big Answer Display Boxes */}
          <div className="pt-1">
            {isSingleAnswerWord ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={!!gradedResult}
                  onClick={() => setActiveField('single')}
                  className={`min-w-[140px] h-16 px-4 rounded-2xl border-2 text-left flex flex-col justify-center transition-all ${
                    activeField === 'single' && !gradedResult
                      ? 'bg-[#E9F4FF] border-[#2589D8] ring-2 ring-[#2589D8]/30'
                      : 'bg-[#FFFDF8] border-[#3E3228]'
                  }`}
                >
                  <span className="text-[11px] font-bold text-[#6B5B4E]">
                    你的答案
                  </span>
                  <span className="text-2xl font-black math-num text-[#2D231B]">
                    {singleVal || (
                      <span className="text-[#C2B39F] font-normal">點選輸入</span>
                    )}
                  </span>
                </button>
                {question.quotientUnit && (
                  <span className="text-lg font-black text-[#2D231B]">
                    {question.quotientUnit}
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  disabled={!!gradedResult}
                  onClick={() => setActiveField('quotient')}
                  className={`flex-1 sm:flex-none sm:w-40 h-16 px-4 rounded-2xl border-2 text-left flex flex-col justify-center transition-all ${
                    activeField === 'quotient' && !gradedResult
                      ? 'bg-[#E9F4FF] border-[#2589D8] ring-2 ring-[#2589D8]/30'
                      : 'bg-[#FFFDF8] border-[#3E3228]'
                  }`}
                >
                  <span className="text-[11px] font-bold text-[#6B5B4E]">
                    商{question.quotientUnit ? `（${question.quotientUnit}）` : ''}
                  </span>
                  <span className="text-2xl font-black math-num text-[#2D231B]">
                    {quotientVal || (
                      <span className="text-[#C2B39F] font-normal">?</span>
                    )}
                  </span>
                </button>

                <span className="text-2xl font-black text-[#8E7B68]" aria-hidden="true">
                  ⋯
                </span>

                <button
                  type="button"
                  disabled={!!gradedResult}
                  onClick={() => setActiveField('remainder')}
                  className={`flex-1 sm:flex-none sm:w-40 h-16 px-4 rounded-2xl border-2 text-left flex flex-col justify-center transition-all ${
                    activeField === 'remainder' && !gradedResult
                      ? 'bg-[#FFF4D6] border-[#D9820B] ring-2 ring-[#D9820B]/30'
                      : 'bg-[#FFFDF8] border-[#3E3228]'
                  }`}
                >
                  <span className="text-[11px] font-bold text-[#6B5B4E]">
                    餘數{question.remainderUnit ? `（${question.remainderUnit}）` : '（選填）'}
                  </span>
                  <span className="text-2xl font-black math-num text-[#2D231B]">
                    {remainderVal || (
                      <span className="text-[#C2B39F] font-normal">0</span>
                    )}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Interactive Tool Toggles: Scratchpad & Multiplication Table */}
          {!gradedResult && (
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowScratchpad((prev) => !prev)}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-xs font-bold transition-colors whitespace-nowrap ${
                    showScratchpad
                      ? 'bg-[#FFE49E] border-[#3E3228] text-[#2D231B]'
                      : 'bg-white border-[#D9CBB8] text-[#5C4D40] hover:border-[#3E3228]'
                  }`}
                >
                  <PenTool className="w-4 h-4 text-[#2589D8]" />
                  {showScratchpad ? '收合手寫草稿紙' : '打開手寫草稿紙'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowMultHelper((prev) => !prev)}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-xs font-bold transition-colors whitespace-nowrap ${
                    showMultHelper
                      ? 'bg-[#E9F4FF] border-[#2589D8] text-[#175B94]'
                      : 'bg-white border-[#D9CBB8] text-[#5C4D40] hover:border-[#3E3228]'
                  }`}
                >
                  <Grid3x3 className="w-4 h-4 text-[#2589D8]" />
                  {showMultHelper
                    ? `隱藏 ${question.divisor} 的乘法表`
                    : `${question.divisor} 的乘法提示`}
                </button>
              </div>

              {showMultHelper && (
                <div className="p-3 bg-[#FFF9EB] border-2 border-[#DDD0BC] rounded-2xl grid grid-cols-3 sm:grid-cols-9 gap-2 text-center">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <div key={n} className="text-xs math-num py-1">
                      <span className="text-[#7D6B5D]">
                        {question.divisor}×{n}=
                      </span>
                      <span className="font-black text-[#2D231B]">
                        {question.divisor * n}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {showScratchpad && (
                <ScratchpadCanvas
                  equationHint={`${question.dividend} ÷ ${question.divisor}`}
                />
              )}
            </div>
          )}

          {/* Instant Grading Feedback + Mascot */}
          {gradedResult && (
            <div className="space-y-5 pt-2">
              <div
                className={`p-4 sm:p-5 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center gap-4 ${
                  gradedResult.isCorrect
                    ? 'bg-[#E9F9F0] border-[#1F9D63]'
                    : 'bg-[#FDECE8] border-[#D94E41]'
                }`}
              >
                <MascotImage
                  variant={gradedResult.isCorrect ? 'celebrate' : 'owl'}
                  size="sm"
                />
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3
                      className={`text-base sm:text-lg font-black inline-flex items-center gap-1.5 ${
                        gradedResult.isCorrect
                          ? 'text-[#177A4C]'
                          : 'text-[#B63A2E]'
                      }`}
                    >
                      {gradedResult.isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 shrink-0" />
                      )}
                      {gradedResult.diagnosisTitle}
                    </h3>
                    {gradedResult.errorType && (
                      <span className="text-xs font-bold text-[#B63A2E]">
                        診斷：{ERROR_TYPE_METADATA[gradedResult.errorType].label}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-[#2D231B] leading-relaxed">
                    {gradedResult.diagnosisDetail}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs font-bold">
                    <span className="text-[#5C4D40]">
                      正確答案：
                      <span className="math-num font-black text-[#2D231B]">
                        {gradedResult.correctDisplay}
                      </span>
                    </span>
                    {!gradedResult.isCorrect && (
                      <span className="text-[#B63A2E]">
                        已自動加入錯題本
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  {!gradedResult.isCorrect && (
                    <button
                      type="button"
                      onClick={() => setShowWrongModal(true)}
                      className="min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl sketch-btn-warm text-xs sm:text-sm font-bold whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4" />
                      重看錯因動畫
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowTutorial((prev) => !prev)}
                    className="min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl sketch-btn-secondary text-xs sm:text-sm font-bold whitespace-nowrap"
                  >
                    <BookOpen className="w-4 h-4 text-[#2589D8]" />
                    {showTutorial ? '收合解題步驟' : '查看詳細解題步驟'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 sm:flex-none min-h-[48px] inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl sketch-btn-primary text-sm sm:text-base font-bold whitespace-nowrap"
                >
                  {currentIndex < questions.length - 1 ? '下一題' : '查看批改總結'}
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>

              {showTutorial && <StepByStepTutorial question={question} />}
            </div>
          )}
        </div>

        {/* Right/Bottom: Big Tactile Touch Keypad (5 cols, visible while answering) */}
        {!gradedResult && (
          <div className="lg:col-span-5">
            <TouchKeypad
              activeFieldLabel={activeFieldLabel}
              onDigit={appendDigit}
              onBackspace={handleBackspace}
              onClear={handleClearField}
              onSubmit={handleSubmit}
              submitDisabled={submitDisabled}
              submitLabel="提交並批改答案"
            />
          </div>
        )}
      </div>

      {/* Wrong Answer Interactive Animation Popup */}
      {gradedResult && !gradedResult.isCorrect && (
        <WrongAnswerModal
          open={showWrongModal}
          question={question}
          result={gradedResult}
          userInput={lastSubmittedInput}
          onClose={() => setShowWrongModal(false)}
          onGoToConceptLab={(target) => {
            setShowWrongModal(false);
            onGoToConceptLab?.(target);
          }}
        />
      )}
    </div>
  );
}
