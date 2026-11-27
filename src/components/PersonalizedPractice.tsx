import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, ClipboardCheck, Layers } from 'lucide-react';
import {
  ERROR_TYPE_METADATA,
  generatePersonalizedSet,
} from '../engine/divisionEngine';
import { ErrorFrequency } from '../hooks/useStudentProgress';
import {
  ConceptFocusTarget,
  DivisionQuestion,
  ErrorType,
  GradingResult,
} from '../types/math';
import { MascotImage } from './MascotImage';
import { PracticeSession } from './PracticeSession';

interface PersonalizedPracticeProps {
  rankedErrors: ErrorFrequency[];
  preselectedError?: ErrorType | null;
  onConsumedPreselect?: () => void;
  onRecordAttempt: (question: DivisionQuestion, result: GradingResult) => void;
  onStartDiagnostic: () => void;
  onGoAnalytics: () => void;
  onGoToConceptLab: (target: ConceptFocusTarget) => void;
}

const ALL_ERROR_TYPES: ErrorType[] = [
  'remainder_ge_divisor',
  'zero_placeholder_missed',
  'quotient_off_by_one',
  'word_problem_remainder_logic',
  'place_value_alignment',
  'multiplication_fact_error',
  'remainder_omitted_or_extra',
];

export function PersonalizedPractice({
  rankedErrors,
  preselectedError,
  onConsumedPreselect,
  onRecordAttempt,
  onStartDiagnostic,
  onGoAnalytics,
  onGoToConceptLab,
}: PersonalizedPracticeProps) {
  const [selectedErrors, setSelectedErrors] = useState<ErrorType[]>(() =>
    rankedErrors.length > 0
      ? rankedErrors.slice(0, 2).map((e) => e.errorType)
      : ['remainder_ge_divisor', 'zero_placeholder_missed']
  );
  const [setSize, setSetSize] = useState<6 | 9>(6);
  const [activeSet, setActiveSet] = useState<DivisionQuestion[] | null>(null);
  const [activeSubtitle, setActiveSubtitle] = useState('');

  useEffect(() => {
    if (preselectedError) {
      setSelectedErrors([preselectedError]);
      const qs = generatePersonalizedSet([preselectedError], 6);
      setActiveSet(qs);
      setActiveSubtitle(
        `專項補強：${ERROR_TYPE_METADATA[preselectedError].label} · 3 階漸進訓練`
      );
      onConsumedPreselect?.();
    }
  }, [preselectedError, onConsumedPreselect]);

  const toggleError = (err: ErrorType) => {
    setSelectedErrors((prev) => {
      if (prev.includes(err)) {
        return prev.length > 1 ? prev.filter((x) => x !== err) : prev;
      }
      return [...prev, err].slice(0, 3);
    });
  };

  const handleGenerateAndStart = (errorsToUse: ErrorType[], count: 6 | 9) => {
    const targets =
      errorsToUse.length > 0
        ? errorsToUse
        : (['remainder_ge_divisor'] as ErrorType[]);
    const qs = generatePersonalizedSet(targets, count);
    const names = targets
      .map((t) => ERROR_TYPE_METADATA[t].shortLabel)
      .join('、');
    setActiveSet(qs);
    setActiveSubtitle(`針對「${names}」· 共 ${count} 題 3 階特訓`);
  };

  if (activeSet) {
    return (
      <PracticeSession
        title="個人化進階強化練習"
        subtitle={activeSubtitle}
        questions={activeSet}
        onRecordAttempt={onRecordAttempt}
        onExit={() => setActiveSet(null)}
        onRestart={() => {
          setActiveSet(generatePersonalizedSet(selectedErrors, setSize));
        }}
        onGoAnalytics={() => {
          setActiveSet(null);
          onGoAnalytics();
        }}
        onGoToConceptLab={(target) => {
          setActiveSet(null);
          onGoToConceptLab(target);
        }}
      />
    );
  }

  const hasDetectedWeaknesses = rankedErrors.length > 0;

  return (
    <div className="space-y-6">
      {/* Header Banner with Owl Detective */}
      <div className="sketch-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <MascotImage variant="owl" size="md" />
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#2589D8]">
              貓頭鷹偵探出題 · 依錯題類型自動生成
            </p>
            <h1 className="text-xl sm:text-2xl font-black text-[#2D231B] tracking-tight">
              個人化進階強化練習
            </h1>
            <p className="text-xs sm:text-sm text-[#6B5B4E] leading-relaxed">
              依照你的錯誤類型，自動編排「熱身鞏固 → 對症核心 → 進階遷移」三階段特訓！
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onStartDiagnostic}
          className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl sketch-btn-secondary text-sm font-bold whitespace-nowrap shrink-0"
        >
          <ClipboardCheck className="w-4 h-4 text-[#2589D8]" />
          先做 6 題診斷
        </button>
      </div>

      {/* Auto-Detected Weakness Banner */}
      {hasDetectedWeaknesses ? (
        <div className="p-5 sm:p-6 rounded-2xl bg-[#FFF4D6] border-2 border-[#3E3228] shadow-[3px_3px_0px_#3E3228] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-black text-[#9A5B00]">
              偵測到 {rankedErrors.length} 項需加強觀念
            </p>
            <h2 className="text-lg font-black text-[#2D231B]">
              建議優先特訓：
              {rankedErrors
                .slice(0, 2)
                .map((e) => e.meta.label)
                .join('、')}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C4D40] leading-relaxed">
              {rankedErrors[0].meta.remedyStrategy}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const topTargets = rankedErrors.slice(0, 2).map((e) => e.errorType);
              setSelectedErrors(topTargets);
              handleGenerateAndStart(topTargets, 6);
            }}
            className="min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl sketch-btn-primary text-sm sm:text-base font-bold whitespace-nowrap shrink-0"
          >
            立即開始專屬補強（6 題）
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="sketch-card-soft p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm sm:text-base font-black text-[#2D231B]">
              還沒有錯題紀錄？先做診斷或自選題型特訓！
            </h2>
            <p className="text-xs sm:text-sm text-[#6B5B4E]">
              你可以點右上角做 6 題能力診斷，或直接在下方點選想攻克的三年級易錯題型。
            </p>
          </div>
          <button
            type="button"
            onClick={onStartDiagnostic}
            className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl sketch-btn-primary text-xs sm:text-sm font-bold whitespace-nowrap shrink-0"
          >
            進行 6 題能力診斷
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Selection Grid + Blueprint */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-black text-[#2D231B]">
              點選欲強化的錯誤類型（1–3 項）
            </h2>
            <span className="text-xs font-bold text-[#6B5B4E] math-num">
              已選 {selectedErrors.length} / 3
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ALL_ERROR_TYPES.map((errId) => {
              const meta = ERROR_TYPE_METADATA[errId];
              const freq = rankedErrors.find((r) => r.errorType === errId);
              const isSelected = selectedErrors.includes(errId);

              return (
                <button
                  key={errId}
                  type="button"
                  onClick={() => toggleError(errId)}
                  className={`text-left p-4 rounded-2xl border-2 transition-all active:scale-[0.99] ${
                    isSelected
                      ? 'bg-[#E9F4FF] border-[#2589D8] shadow-[3px_3px_0px_#2589D8]'
                      : 'bg-white border-[#3E3228] shadow-[2px_2px_0px_#3E3228] hover:bg-[#FFFDF8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold mb-1">
                    {freq ? (
                      <span className="text-[#D94E41] math-num">
                        歷史錯誤 {freq.count} 次
                      </span>
                    ) : (
                      <span className="text-[#9A8978]">三年級常見易錯點</span>
                    )}
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-[#2589D8] shrink-0" />
                    )}
                  </div>
                  <h3 className="text-sm font-black text-[#2D231B]">
                    {meta.label}
                  </h3>
                  <p className="text-xs text-[#6B5B4E] mt-1 leading-relaxed">
                    {meta.checkRule}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 3-Stage Blueprint Card */}
        <div className="lg:col-span-4 sketch-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#2589D8]" />
            <h2 className="text-sm font-black text-[#2D231B]">
              三階段階梯式特訓
            </h2>
          </div>

          <ol className="space-y-3.5 text-xs">
            <li className="pb-3 border-b-2 border-dashed border-[#EFE5D4]">
              <div className="font-black text-[#2D231B]">
                第 1 階：觀念熱身（前 {setSize / 3} 題）
              </div>
              <p className="text-[#6B5B4E] mt-1 leading-relaxed">
                用較小數字鎖定該錯誤規則，先建立正確計算手感。
              </p>
            </li>
            <li className="pb-3 border-b-2 border-dashed border-[#EFE5D4]">
              <div className="font-black text-[#2D231B]">
                第 2 階：對症核心（中 {setSize / 3} 題）
              </div>
              <p className="text-[#6B5B4E] mt-1 leading-relaxed">
                三年級標準難度的易錯邊界題，專門突破粗心陷阱。
              </p>
            </li>
            <li>
              <div className="font-black text-[#2D231B]">
                第 3 階：進階遷移（後 {setSize / 3} 題）
              </div>
              <p className="text-[#6B5B4E] mt-1 leading-relaxed">
                升級為多位數直式或生活應用題，確認觀念徹底吸收。
              </p>
            </li>
          </ol>

          <div className="space-y-2 pt-2 border-t-2 border-dashed border-[#E5D8C3]">
            <span className="block text-xs font-bold text-[#6B5B4E]">
              特訓題數
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F4EAD8] border-2 border-[#3E3228] rounded-xl">
              {([6, 9] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setSetSize(cnt)}
                  className={`min-h-[44px] text-xs font-bold rounded-lg math-num transition-colors ${
                    setSize === cnt
                      ? 'bg-white text-[#2D231B] border-2 border-[#3E3228]'
                      : 'text-[#6B5B4E] border-2 border-transparent'
                  }`}
                >
                  {cnt} 題（每階 {cnt / 3} 題）
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleGenerateAndStart(selectedErrors, setSize)}
            className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl sketch-btn-primary text-sm sm:text-base font-bold whitespace-nowrap"
          >
            生成並開始進階練習
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
