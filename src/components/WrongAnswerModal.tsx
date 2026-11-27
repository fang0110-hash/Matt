import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { ERROR_TYPE_METADATA } from '../engine/divisionEngine';
import {
  ConceptFocusTarget,
  DivisionQuestion,
  ErrorType,
  GradingResult,
  UserAnswerInput,
} from '../types/math';
import { MascotImage } from './MascotImage';

interface WrongAnswerModalProps {
  open: boolean;
  question: DivisionQuestion;
  result: GradingResult;
  userInput: UserAnswerInput;
  onClose: () => void;
  onGoToConceptLab: (target: ConceptFocusTarget) => void;
}

export function getConceptTargetForError(
  question: DivisionQuestion,
  errorType: ErrorType | undefined
): ConceptFocusTarget {
  const err = errorType ?? 'multiplication_fact_error';

  if (err === 'remainder_ge_divisor' || err === 'remainder_omitted_or_extra') {
    // Scale down large dividends while keeping the same divisor & remainder behavior so kids can physically sort on plates
    const d = Math.max(2, Math.min(8, question.divisor));
    const clampedDivd =
      question.dividend <= 28
        ? Math.max(6, question.dividend)
        : d * 3 + (question.remainder > 0 ? Math.min(question.remainder, d - 1) : 0);
    return {
      stage: 'sharing',
      dividend: clampedDivd,
      divisor: d,
      reasonLabel:
        err === 'remainder_ge_divisor'
          ? '手動平分練習：親手確認「餘數一定要小於除數」'
          : '手動平分練習：觀察分完後到底有沒有剩下的餘數',
    };
  }

  if (err === 'quotient_off_by_one' || err === 'multiplication_fact_error') {
    const d = Math.max(3, Math.min(9, question.divisor));
    const clampedDivd =
      question.dividend >= 15 && question.dividend <= Math.min(80, d * 9 + d - 1)
        ? question.dividend
        : Math.min(80, d * Math.min(8, Math.max(3, question.quotient % 10 || 6)) + (question.remainder % d));
    return {
      stage: 'inverse',
      dividend: Math.max(15, clampedDivd),
      divisor: d,
      reasonLabel: '乘除試商天平：用九九乘法找出不超過又最接近的商',
    };
  }

  if (err === 'zero_placeholder_missed') {
    return {
      stage: 'checkpoint',
      checkpointId: 'cp-5',
      reasonLabel: '觀念測驗：攻克「不夠除要補 0」的關鍵規則',
    };
  }

  if (err === 'word_problem_remainder_logic') {
    return {
      stage: 'checkpoint',
      checkpointId: 'cp-6',
      reasonLabel: '觀念測驗：掌握應用題「餘數進一法與去尾法」',
    };
  }

  // place_value_alignment
  return {
    stage: 'checkpoint',
    checkpointId: 'cp-2',
    reasonLabel: '觀念測驗：用驗算規則檢查商的位數與餘數',
  };
}

const STAGE_CTA_LABEL: Record<ConceptFocusTarget['stage'], string> = {
  sharing: '去「手動平分」動手分看看',
  inverse: '去「試商天平」練習找商',
  checkpoint: '去「觀念測驗」強化這個觀念',
};

export function WrongAnswerModal({
  open,
  question,
  result,
  userInput,
  onClose,
  onGoToConceptLab,
}: WrongAnswerModalProps) {
  // 3-beat animation phase: 0 (show mistake) -> 1 (show transition/fix) -> 2 (show verified right answer)
  const [beat, setBeat] = useState<0 | 1 | 2>(0);
  const [replayKey, setReplayKey] = useState(0);

  const errorType: ErrorType = result.errorType ?? 'multiplication_fact_error';
  const errorMeta = ERROR_TYPE_METADATA[errorType];
  const conceptTarget = getConceptTargetForError(question, errorType);

  useEffect(() => {
    if (!open) return;
    setBeat(0);
    const t1 = window.setTimeout(() => setBeat(1), 1700);
    const t2 = window.setTimeout(() => setBeat(2), 3600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [open, replayKey, question.id]);

  const handleReplay = () => {
    setReplayKey((k) => k + 1);
  };

  // Parse student's raw numeric values for accurate animated comparison
  const parsedUserQ = parseInt(userInput.quotient.trim(), 10);
  const parsedUserR =
    userInput.remainder.trim() === ''
      ? 0
      : parseInt(userInput.remainder.trim(), 10);
  const parsedSingle = parseInt((userInput.singleAnswer ?? '').trim(), 10);

  const renderAnimatedDemo = () => {
    const { dividend, divisor, quotient, remainder, answerMode } = question;

    // 1. Remainder >= Divisor Animation
    if (errorType === 'remainder_ge_divisor') {
      const shownRem = Number.isNaN(parsedUserR) ? divisor + 1 : Math.min(parsedUserR, 18);
      const transferable = Math.min(divisor, shownRem);
      const leftoverAfter = Math.max(0, shownRem - transferable);

      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#6B5B4E]">
            <span>動畫演示：餘數裡還能再分出 1 份！</span>
            <span className="math-num text-[#2D231B]">除數 = {divisor}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
            {/* Remainder Dish */}
            <div
              className={`p-3 rounded-xl border-2 transition-colors ${
                beat === 0
                  ? 'bg-[#FDECE8] border-[#D94E41]'
                  : 'bg-[#FFF4D6] border-[#D9820B]'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span className={beat === 0 ? 'text-[#B63A2E]' : 'text-[#9A5B00]'}>
                  {beat === 0 ? `你寫的餘數（${shownRem} ≥ ${divisor}）` : '分完後剩下的餘數'}
                </span>
                <span className="math-num font-black">
                  {beat === 0 ? shownRem : beat === 1 ? leftoverAfter : remainder}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 min-h-[36px] items-center">
                {Array.from({
                  length: beat === 0 ? shownRem : beat === 1 ? leftoverAfter : Math.min(remainder, 12),
                }).map((_, i) => (
                  <motion.span
                    key={`rem-${i}`}
                    layout
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{
                      scale: 1,
                      opacity: 1,
                      y: beat === 0 && i < transferable ? [0, -4, 0] : 0,
                    }}
                    transition={{ duration: 0.35 }}
                    className={`w-4 h-4 rounded-full border-2 border-[#2D231B] ${
                      beat === 0 && i < transferable
                        ? 'bg-[#D94E41]'
                        : 'bg-[#F29F05]'
                    }`}
                  />
                ))}
                {beat >= 1 && (beat === 1 ? leftoverAfter : remainder) === 0 && (
                  <span className="text-xs font-bold text-[#177A4C]">
                    剛好全部分完（0）！
                  </span>
                )}
              </div>
            </div>

            {/* Extra Group Flying In */}
            <div
              className={`p-3 rounded-xl border-2 transition-colors flex flex-col justify-between ${
                beat >= 1
                  ? 'bg-[#E9F9F0] border-[#1F9D63]'
                  : 'bg-[#FAF5EC] border-dashed border-[#C8BAA5]'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span className={beat >= 1 ? 'text-[#177A4C]' : 'text-[#8E7B68]'}>
                  {beat >= 1 ? `湊出新的一份（商 + 1）` : `滿 ${divisor} 顆就能再分 1 份`}
                </span>
                <span className="math-num font-black text-[#177A4C]">
                  {beat >= 1 ? `+1 份` : `0`}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 min-h-[36px] items-center">
                {beat >= 1 ? (
                  Array.from({ length: Math.min(divisor, 10) }).map((_, i) => (
                    <motion.span
                      key={`new-${i}`}
                      initial={{ x: -40, scale: 0.4, opacity: 0 }}
                      animate={{ x: 0, scale: 1, opacity: 1 }}
                      transition={{ delay: i * 0.05, duration: 0.35 }}
                      className="w-4 h-4 rounded-full bg-[#1F9D63] border-2 border-[#2D231B]"
                    />
                  ))
                ) : (
                  <span className="text-[11px] font-bold text-[#9A8978]">
                    紅色這 {transferable} 顆其實夠再分 1 份喔...
                  </span>
                )}
              </div>
            </div>
          </div>

          <p className="text-xs font-bold text-[#2D231B] bg-white border-2 border-[#E5D8C3] rounded-xl px-3 py-2">
            {beat === 0 && `你填的餘數 ${shownRem} 比除數 ${divisor} 大（或相等），代表還沒分完！`}
            {beat === 1 && `把餘數裡的 ${divisor} 拿出來再分 1 份，商就會變大！`}
            {beat === 2 &&
              `正確答案是商 ${quotient}、餘數 ${remainder}，檢查：餘數 ${remainder} < 除數 ${divisor}，完成！`}
          </p>
        </div>
      );
    }

    // 2. Zero Placeholder Missed Animation
    if (errorType === 'zero_placeholder_missed' || errorType === 'place_value_alignment') {
      const qDigits = String(quotient).split('');
      const placeNames =
        qDigits.length === 3
          ? ['百位', '十位', '個位']
          : qDigits.length === 2
            ? ['十位', '個位']
            : ['個位'];
      const userQStr = Number.isNaN(parsedUserQ) ? '?' : String(parsedUserQ);
      const userProd = Number.isNaN(parsedUserQ) ? 0 : parsedUserQ * divisor;

      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#6B5B4E]">
            <span>動畫演示：位數對齊與「補 0 佔位」</span>
            <span className="math-num text-[#2D231B]">
              目標：{dividend} ÷ {divisor}
            </span>
          </div>

          <div className="p-4 bg-white border-2 border-[#E5D8C3] rounded-xl flex flex-col items-center gap-3">
            <div className="flex items-center gap-2">
              {qDigits.map((digit, idx) => {
                const isZero = digit === '0';
                const showCorrect = beat >= 1;
                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <span className="text-[11px] font-bold text-[#8E7B68]">
                      {placeNames[idx] ?? ''}
                    </span>
                    <motion.div
                      animate={
                        isZero && beat === 1
                          ? { scale: [0.5, 1.25, 1], rotate: [-8, 6, 0] }
                          : { scale: 1 }
                      }
                      transition={{ duration: 0.45 }}
                      className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center text-2xl font-black math-num ${
                        beat === 0
                          ? isZero
                            ? 'bg-[#FDECE8] border-dashed border-[#D94E41] text-[#D94E41]'
                            : 'bg-[#FFFDF8] border-[#3E3228] text-[#2D231B]'
                          : isZero
                            ? 'bg-[#FFE49E] border-[#D9820B] text-[#2D231B]'
                            : 'bg-[#E9F9F0] border-[#1F9D63] text-[#177A4C]'
                      }`}
                    >
                      {showCorrect ? digit : isZero ? '漏!' : userQStr[idx] ?? '?'}
                    </motion.div>
                  </div>
                );
              })}
            </div>

            <div className="text-xs font-bold math-num text-center">
              {beat === 0 && (
                <span className="text-[#B63A2E]">
                  驗算你的商：{divisor} × {userQStr} = {userProd}（離 {dividend} 差太多了！）
                </span>
              )}
              {beat === 1 && (
                <span className="text-[#9A5B00]">
                  拉下來不夠除時，一定要在該位補上「0」佔住位子！
                </span>
              )}
              {beat === 2 && (
                <span className="text-[#177A4C]">
                  正確驗算：{divisor} × {quotient}
                  {remainder > 0 ? ` + ${remainder}` : ''} = {dividend}（完全吻合！）
                </span>
              )}
            </div>
          </div>
        </div>
      );
    }

    // 3. Word Problem Ceiling / Floor Remainder Logic Animation
    if (
      errorType === 'word_problem_remainder_logic' &&
      (answerMode === 'word_ceiling' || answerMode === 'word_floor')
    ) {
      const isCeiling = answerMode === 'word_ceiling';
      const unit = question.quotientUnit ?? '份';
      const remUnit = question.remainderUnit ?? '個';
      const shownGroups = Math.min(quotient, 5);
      const finalAns =
        question.expectedSingleAnswer ??
        (isCeiling && remainder > 0 ? quotient + 1 : quotient);

      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#6B5B4E]">
            <span>
              動畫演示：{isCeiling ? '餘數進一法（+1）' : '餘數去尾法（捨去）'}
            </span>
            <span className="math-num text-[#2D231B]">
              {dividend} ÷ {divisor} = {quotient}⋯{remainder}
            </span>
          </div>

          <div className="p-3.5 bg-white border-2 border-[#E5D8C3] rounded-xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {Array.from({ length: shownGroups }).map((_, idx) => (
                <div
                  key={idx}
                  className="px-2.5 py-2 rounded-xl bg-[#E9F4FF] border-2 border-[#2589D8] text-xs font-black text-[#175B94] math-num"
                >
                  第{idx + 1}{unit}（滿{divisor}）
                </div>
              ))}
              {quotient > shownGroups && (
                <span className="text-xs font-bold text-[#8E7B68]">
                  ⋯共 {quotient} {unit}
                </span>
              )}

              {/* Leftover / Extra Unit Animation */}
              {isCeiling ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0.6 }}
                  animate={
                    beat >= 1
                      ? { scale: [0.9, 1.08, 1], opacity: 1 }
                      : { scale: 1, opacity: 1 }
                  }
                  transition={{ duration: 0.4 }}
                  className={`px-3 py-2 rounded-xl border-2 text-xs font-black math-num ${
                    beat >= 1
                      ? 'bg-[#E9F9F0] border-[#1F9D63] text-[#177A4C]'
                      : 'bg-[#FFF4D6] border-dashed border-[#D9820B] text-[#9A5B00]'
                  }`}
                >
                  {beat === 0
                    ? `還剩 ${remainder} ${remUnit}沒地方放！`
                    : `多加 1 ${unit}（放這 ${remainder} ${remUnit}）`}
                </motion.div>
              ) : (
                <motion.div
                  animate={beat >= 1 ? { opacity: 0.45, scale: 0.94 } : { opacity: 1 }}
                  className="px-3 py-2 rounded-xl border-2 border-dashed border-[#D94E41] bg-[#FDECE8] text-xs font-black text-[#B63A2E]"
                >
                  剩 {remainder} {remUnit}（不夠 {divisor}，不能算 1 {unit}）
                </motion.div>
              )}
            </div>

            <p className="text-xs font-bold text-[#2D231B]">
              {beat === 0 &&
                `你填了 ${Number.isNaN(parsedSingle) ? '?' : parsedSingle} ${unit}，先看算式：裝滿 ${quotient} ${unit} 後還剩下 ${remainder} ${remUnit}。`}
              {beat === 1 &&
                (isCeiling
                  ? `題目要「全部裝完／載完」，剩下的 ${remainder} ${remUnit} 也需要再多準備 1 ${unit}！`
                  : `題目問「最多完整幾${unit}」，剩下的 ${remainder} ${remUnit} 不夠湊滿 1 ${unit}，所以要捨去！`)}
              {beat === 2 &&
                (isCeiling
                  ? `所以 ${quotient} + 1 = ${finalAns} ${unit}！`
                  : `所以最多只能算 ${finalAns} ${unit}！`)}
            </p>
          </div>
        </div>
      );
    }

    // 4. Default / Quotient Off-by-One / Multiplication Fact / Remainder Omitted Bar Animation
    const safeUserQ = Number.isNaN(parsedUserQ) ? Math.max(1, quotient - 1) : parsedUserQ;
    const userProd = safeUserQ * divisor;
    const exactProd = quotient * divisor;
    const maxScale = Math.max(dividend, userProd, exactProd, 1);

    const activeBarValue = beat === 0 ? userProd : exactProd;
    const activeBarWidth = Math.min(100, Math.max(12, (activeBarValue / maxScale) * 100));
    const targetBarWidth = Math.min(100, Math.max(12, (dividend / maxScale) * 100));
    const remBarWidth = beat >= 1 && remainder > 0 ? Math.max(6, (remainder / maxScale) * 100) : 0;

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-[#6B5B4E]">
          <span>動畫演示：乘積長度比一比</span>
          <span className="math-num text-[#2D231B]">
            目標被除數 = {dividend}
          </span>
        </div>

        <div className="p-3.5 bg-white border-2 border-[#E5D8C3] rounded-xl space-y-3">
          {/* Target Dividend Bar */}
          <div>
            <div className="flex justify-between text-[11px] font-bold text-[#6B5B4E] mb-1">
              <span>被除數目標</span>
              <span className="math-num text-[#2D231B]">{dividend}</span>
            </div>
            <div className="h-7 bg-[#F4EAD8] rounded-lg border-2 border-[#3E3228] overflow-hidden">
              <div
                className="h-full bg-[#3E3228] text-white text-xs font-bold math-num flex items-center justify-end pr-2"
                style={{ width: `${targetBarWidth}%` }}
              >
                {dividend}
              </div>
            </div>
          </div>

          {/* Animated Student -> Correct Bar */}
          <div>
            <div className="flex justify-between text-[11px] font-bold mb-1">
              <span className={beat === 0 ? 'text-[#B63A2E]' : 'text-[#177A4C]'}>
                {beat === 0
                  ? `你的答案：${divisor} × ${safeUserQ}${parsedUserR > 0 ? ` + ${parsedUserR}` : ''}`
                  : `正確算式：${divisor} × ${quotient}${remainder > 0 ? ` + 餘 ${remainder}` : ''}`}
              </span>
              <span className="math-num font-black text-[#2D231B]">
                {beat === 0 ? userProd + parsedUserR : dividend}
              </span>
            </div>

            <div className="h-7 bg-[#F4EAD8] rounded-lg border-2 border-[#3E3228] overflow-hidden flex">
              <motion.div
                animate={{ width: `${activeBarWidth}%` }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
                className={`h-full text-white text-xs font-bold math-num flex items-center justify-end pr-2 ${
                  beat === 0 ? 'bg-[#D94E41]' : 'bg-[#1F9D63]'
                }`}
              >
                {activeBarValue}
              </motion.div>
              {remBarWidth > 0 && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: `${remBarWidth}%`, opacity: 1 }}
                  transition={{ duration: 0.4 }}
                  className="h-full bg-[#FFE49E] text-[#2D231B] text-[11px] font-black math-num flex items-center justify-center border-l-2 border-dashed border-[#3E3228]"
                >
                  +{remainder}
                </motion.div>
              )}
            </div>
          </div>

          <p className="text-xs font-bold text-[#2D231B]">
            {beat === 0 &&
              (userProd > dividend
                ? `${divisor} × ${safeUserQ} = ${userProd}，超出目標 ${dividend} 了！`
                : `${divisor} × ${safeUserQ} = ${userProd}，和 ${dividend} 還差 ${dividend - userProd}！`)}
            {beat === 1 &&
              `調整成 ${divisor} × ${quotient} = ${exactProd}，最接近又不超過 ${dividend}！`}
            {beat === 2 &&
              `驗算：${divisor} × ${quotient}${remainder > 0 ? ` + ${remainder}` : ''} = ${dividend}，完全剛剛好！`}
          </p>
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wrong-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#2D231B]/55 backdrop-blur-[2px]"
          />

          {/* Interactive Hand-Drawn Modal / Mobile Bottom Sheet */}
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-[#FFFBF2] border-t-2 sm:border-2 border-[#3E3228] rounded-t-3xl sm:rounded-3xl shadow-[0_-4px_24px_rgba(45,35,27,0.2)] sm:shadow-[5px_5px_0px_#3E3228] flex flex-col"
          >
            {/* Mobile Drag Handle Visual */}
            <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
              <span className="w-10 h-1.5 rounded-full bg-[#D9CBB8]" />
            </div>

            {/* Header */}
            <div className="px-5 pt-3 sm:pt-5 pb-4 border-b-2 border-dashed border-[#E5D8C3] flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <MascotImage variant="owl" size="sm" />
                <div>
                  <p className="text-xs font-black text-[#D94E41] inline-flex items-center gap-1">
                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                    貓頭鷹偵探小教室 · {errorMeta.shortLabel}
                  </p>
                  <h3
                    id="wrong-modal-title"
                    className="text-base sm:text-lg font-black text-[#2D231B] mt-0.5"
                  >
                    {result.diagnosisTitle}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="關閉視窗"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white border-2 border-[#D9CBB8] hover:border-[#3E3228] flex items-center justify-center text-[#6B5B4E] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body: Animated Demo + Beat Controls */}
            <div className="p-5 space-y-4">
              {/* Animated Visual Box */}
              <div
                key={replayKey}
                className="p-4 rounded-2xl bg-[#FFFDF8] border-2 border-[#3E3228] space-y-3"
              >
                {renderAnimatedDemo()}

                {/* 3-Step Interactive Beat Switcher & Replay */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFE5D4]">
                  <div className="flex items-center gap-1.5">
                    {([0, 1, 2] as const).map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBeat(b)}
                        className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold border transition-colors whitespace-nowrap ${
                          beat === b
                            ? 'bg-[#2589D8] border-[#2D231B] text-white'
                            : 'bg-white border-[#D9CBB8] text-[#6B5B4E] hover:border-[#3E3228]'
                        }`}
                      >
                        {b === 0 ? '1. 看錯哪裡' : b === 1 ? '2. 怎麼調整' : '3. 正確結果'}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleReplay}
                    className="min-h-[34px] inline-flex items-center gap-1 px-2.5 text-xs font-bold text-[#6B5B4E] hover:text-[#2D231B] whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    重播
                  </button>
                </div>
              </div>

              {/* Golden Check Rule Callout */}
              <div className="p-3.5 rounded-2xl bg-[#E9F9F0] border-2 border-[#1F9D63] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#1F9D63] shrink-0 mt-0.5" />
                <div className="text-xs text-[#2D231B] leading-relaxed">
                  <strong className="text-[#177A4C]">記住這句口訣：</strong>
                  {errorMeta.checkRule}
                </div>
              </div>

              {/* Guided Concept Lab Box */}
              <div className="p-3.5 rounded-2xl bg-[#FFF4D6] border-2 border-[#EBC066] space-y-1">
                <p className="text-xs font-black text-[#9A5B00] inline-flex items-center gap-1.5">
                  <Compass className="w-4 h-4 shrink-0" />
                  推薦前往觀念練習區補強
                </p>
                <p className="text-xs font-bold text-[#5C4D40]">
                  {conceptTarget.reasonLabel}
                </p>
              </div>
            </div>

            {/* Pinned Action Footer */}
            <div className="px-5 py-4 border-t-2 border-[#E5D8C3] bg-white pb-safe flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => onGoToConceptLab(conceptTarget)}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl sketch-btn-primary text-sm font-bold whitespace-nowrap"
              >
                {STAGE_CTA_LABEL[conceptTarget.stage]}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] px-4 py-3 rounded-xl sketch-btn-secondary text-sm font-bold whitespace-nowrap"
              >
                我看懂了，繼續練習
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
