import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { buildLongDivisionWalkthrough } from '../engine/divisionEngine';
import { DivisionQuestion } from '../types/math';

interface StepByStepTutorialProps {
  question: DivisionQuestion;
  compact?: boolean;
}

export function StepByStepTutorial({
  question,
  compact = false,
}: StepByStepTutorialProps) {
  const walkthrough = useMemo(
    () => buildLongDivisionWalkthrough(question),
    [question]
  );

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [visualMode, setVisualMode] = useState<'vertical' | 'grouping'>(
    'vertical'
  );

  const canShowGrouping = question.dividend <= 60;

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
    setShowAllSteps(false);
    setVisualMode('vertical');
  }, [question.id, question.dividend, question.divisor]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= walkthrough.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, walkthrough.steps.length - 1));
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, walkthrough.steps.length]);

  const currentStep = walkthrough.steps[stepIdx] ?? walkthrough.steps[0];
  const totalSteps = walkthrough.steps.length;
  const dividendChars = walkthrough.dividendStr.split('');
  const cols = dividendChars.length;

  const visibleRows = showAllSteps
    ? walkthrough.workRows
    : walkthrough.workRows.slice(0, currentStep.visibleRowCount);

  const revealedQSet = new Set(
    showAllSteps
      ? walkthrough.quotientCols
          .map((v, i) => (v !== null ? i : -1))
          .filter((i) => i >= 0)
      : currentStep.revealedQuotientCols
  );

  const renderRowCells = (
    value: number,
    endCol: number,
    broughtDownDigit?: number,
    isSubtract?: boolean
  ) => {
    const cells: (string | null)[] = Array(cols).fill(null);
    const valStr = String(value);
    for (let k = 0; k < valStr.length; k++) {
      const colPos = endCol - (valStr.length - 1 - k);
      if (colPos >= 0 && colPos < cols) {
        cells[colPos] = valStr[k];
      }
    }
    const broughtCol =
      broughtDownDigit !== undefined && endCol + 1 < cols ? endCol + 1 : -1;

    return (
      <div className="flex items-center">
        <div className="w-10 shrink-0 text-right pr-2 text-sm font-bold text-[#9A8978] math-num">
          {isSubtract ? '−' : ''}
        </div>
        <div className="w-3 shrink-0" />
        <div className="flex">
          {cells.map((ch, idx) => {
            const isBrought = idx === broughtCol;
            const displayChar = isBrought ? String(broughtDownDigit) : ch;
            return (
              <div
                key={idx}
                className={`w-10 h-9 flex items-center justify-center text-xl font-bold math-num transition-colors ${
                  isBrought
                    ? 'text-[#1D75BC] bg-[#E5F2FF] rounded-lg'
                    : isSubtract
                      ? 'text-[#5C4D40]'
                      : 'text-[#2D231B]'
                }`}
              >
                {displayChar ?? ''}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white border-2 border-[#3E3228] rounded-2xl overflow-hidden shadow-[2.5px_2.5px_0px_#3E3228]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b-2 border-[#3E3228] bg-[#FFF4D6]">
        <div>
          <h4 className="text-sm font-black text-[#2D231B]">
            小熊老師解題步驟教學
          </h4>
          <p className="text-xs text-[#6B5B4E] mt-0.5 font-medium">
            步驟{' '}
            <span className="math-num font-bold text-[#2D231B]">
              {stepIdx + 1} / {totalSteps}
            </span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span>{question.skillTag}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canShowGrouping && (
            <div className="flex items-center gap-1 p-1 bg-white border-2 border-[#3E3228] rounded-xl">
              <button
                type="button"
                onClick={() => setVisualMode('vertical')}
                className={`min-h-[34px] px-2.5 py-1 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  visualMode === 'vertical'
                    ? 'bg-[#2589D8] text-white'
                    : 'text-[#6B5B4E] hover:text-[#2D231B]'
                }`}
              >
                直式算式
              </button>
              <button
                type="button"
                onClick={() => setVisualMode('grouping')}
                className={`min-h-[34px] px-2.5 py-1 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  visualMode === 'grouping'
                    ? 'bg-[#2589D8] text-white'
                    : 'text-[#6B5B4E] hover:text-[#2D231B]'
                }`}
              >
                點點圖解
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setShowAllSteps((prev) => !prev);
            }}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#2D231B] bg-white border-2 border-[#3E3228] rounded-xl hover:bg-[#FFF9EB] transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            {showAllSteps ? '逐步動畫' : '展開全部'}
          </button>
        </div>
      </div>

      {/* Main Two-Zone Body */}
      <div
        className={`grid grid-cols-1 ${
          compact ? 'lg:grid-cols-12' : 'md:grid-cols-12'
        } divide-y-2 md:divide-y-0 md:divide-x-2 divide-[#E5D8C3]`}
      >
        {/* Left Zone: Vertical Long Division on Notebook Paper */}
        <div className="md:col-span-5 p-5 sm:p-6 bg-[#FFFDF8] flex flex-col items-center justify-center min-h-[250px]">
          {visualMode === 'vertical' ? (
            <div className="flex flex-col items-center">
              {/* Place value labels */}
              <div className="flex items-center mb-1">
                <div className="w-10 shrink-0" />
                <div className="w-3 shrink-0" />
                <div className="flex">
                  {dividendChars.map((_, idx) => {
                    const labels =
                      cols === 1
                        ? ['個']
                        : cols === 2
                          ? ['十', '個']
                          : ['百', '十', '個'];
                    const isFocused =
                      !showAllSteps && currentStep.activeCol === idx;
                    return (
                      <div
                        key={idx}
                        className={`w-10 text-center text-xs font-bold transition-colors ${
                          isFocused ? 'text-[#2589D8]' : 'text-[#A89680]'
                        }`}
                      >
                        {labels[idx]}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quotient Row */}
              <div className="flex items-center mb-0.5">
                <div className="w-10 shrink-0 text-right pr-2 text-xs font-bold text-[#A89680]">
                  商
                </div>
                <div className="w-3 shrink-0" />
                <div className="flex">
                  {walkthrough.quotientCols.map((qDigit, idx) => {
                    const isVisible = revealedQSet.has(idx);
                    const isNewlyAdded =
                      !showAllSteps &&
                      currentStep.activeCol === idx &&
                      isVisible &&
                      (currentStep.stage === 'multiply' ||
                        currentStep.stage === 'divide');
                    return (
                      <div
                        key={idx}
                        className={`w-10 h-9 flex items-center justify-center text-xl font-black math-num rounded-lg transition-colors ${
                          isNewlyAdded
                            ? 'text-[#1D75BC] bg-[#E5F2FF] border-2 border-[#2589D8]'
                            : isVisible
                              ? 'text-[#1F9D63]'
                              : 'text-transparent'
                        }`}
                      >
                        {qDigit !== null && isVisible ? qDigit : '0'}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Divisor ) Dividend Row */}
              <div className="flex items-center">
                <div className="w-10 h-11 flex items-center justify-end pr-2 text-2xl font-black text-[#2D231B] math-num">
                  {walkthrough.divisor}
                </div>
                <div className="w-3 h-11 relative flex items-center justify-center">
                  <svg
                    viewBox="0 0 12 44"
                    className="w-3 h-11 text-[#2D231B] overflow-visible"
                    aria-hidden="true"
                  >
                    <path
                      d="M 11 1 Q 3 22 9 43"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <div className="flex border-t-[2.5px] border-[#2D231B]">
                  {dividendChars.map((ch, idx) => {
                    const isFocused =
                      !showAllSteps && currentStep.activeCol === idx;
                    return (
                      <div
                        key={idx}
                        className={`w-10 h-11 flex items-center justify-center text-2xl font-black math-num transition-colors ${
                          isFocused
                            ? 'text-[#1D75BC] bg-[#E5F2FF] rounded-b-lg'
                            : 'text-[#2D231B]'
                        }`}
                      >
                        {ch}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Work Rows */}
              <div className="mt-0.5 space-y-0.5">
                {visibleRows.map((row, idx) => (
                  <div key={idx}>
                    {renderRowCells(
                      row.value,
                      row.endCol,
                      row.broughtDownDigit,
                      row.type === 'subtract'
                    )}
                    {row.type === 'subtract' && (
                      <div className="flex items-center">
                        <div className="w-13 shrink-0" />
                        <div
                          className="h-[2.5px] bg-[#2D231B] rounded-full"
                          style={{ width: `${cols * 40}px` }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Verification Strip */}
              <div className="mt-5 pt-3 border-t-2 border-dashed border-[#E5D8C3] w-full text-center space-y-1">
                <p className="text-xs text-[#6B5B4E] font-medium">
                  驗算：
                  <span className="math-num font-bold text-[#2D231B] ml-1">
                    {walkthrough.verificationFormula}
                  </span>
                </p>
                <p className="text-xs font-bold text-[#177A4C] inline-flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    餘數檢核：
                    <span className="math-num">{walkthrough.remainderCheckFormula}</span>
                  </span>
                </p>
              </div>
            </div>
          ) : (
            /* Grouping Dot Diagram */
            <div className="w-full space-y-3.5">
              <p className="text-xs font-bold text-[#6B5B4E] text-center">
                把 <span className="math-num text-[#2D231B]">{question.dividend}</span> 分成{' '}
                <span className="math-num text-[#2D231B]">{question.divisor}</span> 份，每份{' '}
                <span className="math-num text-[#1F9D63]">{question.quotient}</span> 個
                {question.remainder > 0 && (
                  <>
                    ，剩 <span className="math-num text-[#D9820B]">{question.remainder}</span> 個
                  </>
                )}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Array.from({ length: question.divisor }).map((_, gIdx) => (
                  <div
                    key={gIdx}
                    className="p-2.5 bg-white border-2 border-[#DDD0BC] rounded-xl"
                  >
                    <div className="text-[11px] font-bold text-[#8E7B68] mb-1.5">
                      第 {gIdx + 1} 份
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.from({ length: question.quotient }).map((__, dIdx) => (
                        <span
                          key={dIdx}
                          className="w-3 h-3 rounded-full bg-[#2589D8] border border-[#2D231B] inline-block"
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {question.remainder > 0 && (
                <div className="p-3 bg-[#FFF4D6] border-2 border-[#D9820B] rounded-xl flex items-center justify-between">
                  <span className="text-xs font-bold text-[#9A5B00]">
                    餘數盤（不能再分）
                  </span>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: question.remainder }).map((_, rIdx) => (
                      <span
                        key={rIdx}
                        className="w-3 h-3 rounded-full bg-[#F29F05] border border-[#2D231B] inline-block"
                      />
                    ))}
                    <span className="text-xs font-black text-[#9A5B00] math-num ml-1">
                      剩 {question.remainder}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Zone: Step Narrative + Big Touch Controls */}
        <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5 bg-white">
          {showAllSteps ? (
            <ol className="space-y-4">
              {walkthrough.steps.map((s) => (
                <li
                  key={s.stepNumber}
                  className="pb-4 border-b-2 border-dashed border-[#EFE5D4] last:border-b-0 last:pb-0"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h5 className="text-sm font-black text-[#2D231B]">
                      {s.stepNumber}. {s.title}
                    </h5>
                    {s.formula && (
                      <span className="text-xs font-bold text-[#2589D8] math-num shrink-0">
                        {s.formula}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#5C4D40] leading-relaxed mt-1">
                    {s.explanation}
                  </p>
                  {s.tip && (
                    <p className="text-xs font-bold text-[#9A5B00] bg-[#FFF4D6] border-2 border-[#EBC066] rounded-xl px-3 py-2 mt-2">
                      小提醒：{s.tip}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-[#2589D8]">
                    步驟 {currentStep.stepNumber}
                  </span>
                  {currentStep.formula && (
                    <span className="text-sm font-black text-[#2D231B] math-num bg-[#FFF4D6] border-2 border-[#3E3228] px-3 py-1 rounded-xl">
                      {currentStep.formula}
                    </span>
                  )}
                </div>

                <h5 className="text-lg font-black text-[#2D231B]">
                  {currentStep.title}
                </h5>

                <p className="text-sm sm:text-[15px] text-[#4A3D33] leading-relaxed">
                  {currentStep.explanation}
                </p>

                {currentStep.tip && (
                  <div className="p-3 bg-[#FFF4D6] border-2 border-[#EBC066] rounded-xl text-xs font-bold text-[#7D4B00] leading-relaxed">
                    解題秘訣：{currentStep.tip}
                  </div>
                )}

                {/* Tappable Step Progress Segments */}
                <div className="pt-2 flex items-center gap-1.5">
                  {walkthrough.steps.map((s, idx) => (
                    <button
                      key={s.stepNumber}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setStepIdx(idx);
                      }}
                      aria-label={`跳至第 ${s.stepNumber} 步`}
                      className={`h-3 flex-1 rounded-full border border-[#3E3228] transition-colors ${
                        idx === stepIdx
                          ? 'bg-[#2589D8]'
                          : idx < stepIdx
                            ? 'bg-[#A6D3F7]'
                            : 'bg-[#F4EAD8]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Big Touch Playback Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t-2 border-dashed border-[#E5D8C3]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx((prev) => Math.max(0, prev - 1));
                    }}
                    disabled={stepIdx === 0}
                    className="min-h-[44px] inline-flex items-center gap-1 px-3.5 py-2 text-xs font-bold rounded-xl sketch-btn-secondary disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    上一步
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (stepIdx >= totalSteps - 1) {
                        setStepIdx(0);
                        setIsPlaying(true);
                      } else {
                        setIsPlaying((prev) => !prev);
                      }
                    }}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl sketch-btn-primary whitespace-nowrap shrink-0"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-4 h-4" />
                        暫停
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        {stepIdx >= totalSteps - 1 ? '重播' : '自動播放'}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx((prev) => Math.min(totalSteps - 1, prev + 1));
                    }}
                    disabled={stepIdx >= totalSteps - 1}
                    className="min-h-[44px] inline-flex items-center gap-1 px-3.5 py-2 text-xs font-bold rounded-xl sketch-btn-secondary disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                  >
                    下一步
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                  className="min-h-[44px] inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-[#6B5B4E] hover:text-[#2D231B] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  重置
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
