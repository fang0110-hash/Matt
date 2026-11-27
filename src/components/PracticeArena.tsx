import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, ClipboardCheck } from 'lucide-react';
import {
  UNIT_METADATA,
  UNIT_ORDER,
  generateDiagnosticQuiz,
  generateQuestionForUnit,
} from '../engine/divisionEngine';
import {
  ConceptFocusTarget,
  DifficultyLevel,
  DivisionQuestion,
  DivisionUnit,
  GradingResult,
} from '../types/math';
import { MascotImage } from './MascotImage';
import { PracticeSession } from './PracticeSession';

interface PracticeArenaProps {
  onRecordAttempt: (question: DivisionQuestion, result: GradingResult) => void;
  onGoPersonalized: () => void;
  onGoAnalytics: () => void;
  onGoToConceptLab: (target: ConceptFocusTarget) => void;
  customQuestions?: DivisionQuestion[] | null;
  customTitle?: string;
  onClearCustom?: () => void;
  autoLaunchDiagnostic?: boolean;
  onConsumedAutoLaunch?: () => void;
}

type PracticeUnitSelection = DivisionUnit | 'mixed';

export function PracticeArena({
  onRecordAttempt,
  onGoPersonalized,
  onGoAnalytics,
  onGoToConceptLab,
  customQuestions,
  customTitle,
  onClearCustom,
  autoLaunchDiagnostic,
  onConsumedAutoLaunch,
}: PracticeArenaProps) {
  const [selectedUnit, setSelectedUnit] =
    useState<PracticeUnitSelection>('basic_remainder');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('standard');
  const [questionCount, setQuestionCount] = useState<5 | 8 | 10>(5);

  const [activeQuestions, setActiveQuestions] = useState<
    DivisionQuestion[] | null
  >(null);
  const [activeTitle, setActiveTitle] = useState('');
  const [activeSubtitle, setActiveSubtitle] = useState('');

  useEffect(() => {
    if (customQuestions && customQuestions.length > 0) {
      setActiveQuestions(customQuestions);
      setActiveTitle(customTitle || '自訂題庫練習卷');
      setActiveSubtitle(`共 ${customQuestions.length} 題`);
    }
  }, [customQuestions, customTitle]);

  useEffect(() => {
    if (autoLaunchDiagnostic) {
      const diag = generateDiagnosticQuiz();
      setActiveQuestions(diag);
      setActiveTitle('三年級除法能力診斷測驗');
      setActiveSubtitle('涵蓋 5 大核心單元，自動分析弱點');
      onConsumedAutoLaunch?.();
    }
  }, [autoLaunchDiagnostic, onConsumedAutoLaunch]);

  const buildStandardSet = (
    unitSel: PracticeUnitSelection,
    diff: DifficultyLevel,
    count: number
  ): DivisionQuestion[] => {
    const list: DivisionQuestion[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < count; i++) {
      const targetUnit =
        unitSel === 'mixed' ? UNIT_ORDER[i % UNIT_ORDER.length] : unitSel;
      let q = generateQuestionForUnit(targetUnit, diff);
      let tries = 0;
      while (
        seen.has(`${q.dividend}-${q.divisor}-${q.answerMode}`) &&
        tries < 12
      ) {
        q = generateQuestionForUnit(targetUnit, diff);
        tries += 1;
      }
      seen.add(`${q.dividend}-${q.divisor}-${q.answerMode}`);
      list.push(q);
    }
    return list;
  };

  const handleStartStandard = () => {
    const qs = buildStandardSet(selectedUnit, difficulty, questionCount);
    const diffName =
      difficulty === 'basic' ? '基礎' : difficulty === 'standard' ? '標準' : '挑戰';
    setActiveQuestions(qs);
    setActiveTitle(
      selectedUnit === 'mixed'
        ? '綜合除法練習'
        : UNIT_METADATA[selectedUnit].label
    );
    setActiveSubtitle(`${diffName}難度 · 共 ${questionCount} 題`);
  };

  const handleStartDiagnostic = () => {
    const diag = generateDiagnosticQuiz();
    setActiveQuestions(diag);
    setActiveTitle('三年級除法能力診斷測驗');
    setActiveSubtitle('涵蓋 5 大單元，找出最需要加強的錯誤類型');
  };

  if (activeQuestions) {
    return (
      <PracticeSession
        title={activeTitle}
        subtitle={activeSubtitle}
        questions={activeQuestions}
        onRecordAttempt={onRecordAttempt}
        onExit={() => {
          setActiveQuestions(null);
          onClearCustom?.();
        }}
        onRestart={
          customQuestions
            ? undefined
            : () => {
                if (activeTitle.includes('診斷')) {
                  setActiveQuestions(generateDiagnosticQuiz());
                } else {
                  setActiveQuestions(
                    buildStandardSet(selectedUnit, difficulty, questionCount)
                  );
                }
              }
        }
        onGoPersonalized={() => {
          setActiveQuestions(null);
          onClearCustom?.();
          onGoPersonalized();
        }}
        onGoAnalytics={() => {
          setActiveQuestions(null);
          onClearCustom?.();
          onGoAnalytics();
        }}
        onGoToConceptLab={(target) => {
          setActiveQuestions(null);
          onClearCustom?.();
          onGoToConceptLab(target);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="sketch-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <MascotImage variant="tutor" size="md" />
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#2589D8]">
              即時批改 · 附觸控數字鍵與手寫草稿紙
            </p>
            <h1 className="text-xl sm:text-2xl font-black text-[#2D231B] tracking-tight">
              選擇練習單元，開始挑戰吧！
            </h1>
            <p className="text-xs sm:text-sm text-[#6B5B4E] leading-relaxed">
              每題作答立即批改並給出直式步驟教學，答錯會自動幫你存進錯題本。
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStartDiagnostic}
          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl sketch-btn-warm text-sm font-bold whitespace-nowrap shrink-0"
        >
          <ClipboardCheck className="w-4 h-4" />
          6 題快速能力診斷
        </button>
      </div>

      {/* Main Responsive Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Unit Cards (8 cols) */}
        <div className="lg:col-span-8 space-y-3">
          <h2 className="text-sm font-black text-[#2D231B] px-1">
            01. 選擇要練習的單元
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {UNIT_ORDER.map((unitId) => {
              const meta = UNIT_METADATA[unitId];
              const isSelected = selectedUnit === unitId;
              return (
                <button
                  key={unitId}
                  type="button"
                  onClick={() => setSelectedUnit(unitId)}
                  className={`text-left p-4 sm:p-5 rounded-2xl border-2 transition-all active:scale-[0.99] ${
                    isSelected
                      ? 'bg-[#E9F4FF] border-[#2589D8] shadow-[3px_3px_0px_#2589D8]'
                      : 'bg-white border-[#3E3228] shadow-[2.5px_2.5px_0px_#3E3228] hover:bg-[#FFFDF8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#6B5B4E] mb-1">
                    <span>{meta.gradeNote}</span>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-[#1D75BC]">
                        <CheckCircle2 className="w-4 h-4" />
                        已選擇
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-black text-[#2D231B]">
                    {meta.label}
                  </h3>
                  <p className="text-xs text-[#6B5B4E] mt-1.5 leading-relaxed">
                    {meta.description}
                  </p>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSelectedUnit('mixed')}
              className={`text-left p-4 sm:p-5 rounded-2xl border-2 transition-all active:scale-[0.99] ${
                selectedUnit === 'mixed'
                  ? 'bg-[#E9F4FF] border-[#2589D8] shadow-[3px_3px_0px_#2589D8]'
                  : 'bg-white border-[#3E3228] shadow-[2.5px_2.5px_0px_#3E3228] hover:bg-[#FFFDF8]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#6B5B4E] mb-1">
                <span>全單元綜合</span>
                {selectedUnit === 'mixed' && (
                  <span className="inline-flex items-center gap-1 text-[#1D75BC]">
                    <CheckCircle2 className="w-4 h-4" />
                    已選擇
                  </span>
                )}
              </div>
              <h3 className="text-base font-black text-[#2D231B]">
                綜合能力混合測驗
              </h3>
              <p className="text-xs text-[#6B5B4E] mt-1.5 leading-relaxed">
                混合表內除法、二位數、三位數直式與生活應用題，模擬段考綜合題型。
              </p>
            </button>
          </div>
        </div>

        {/* Difficulty, Count & Launch Panel (4 cols) */}
        <div className="lg:col-span-4 sketch-card p-5 sm:p-6 space-y-5">
          <h2 className="text-sm font-black text-[#2D231B]">
            02. 設定難度與題數
          </h2>

          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#6B5B4E]">
              題目難度
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F4EAD8] border-2 border-[#3E3228] rounded-xl">
              {(
                [
                  { id: 'basic', label: '基礎' },
                  { id: 'standard', label: '標準' },
                  { id: 'challenge', label: '挑戰' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDifficulty(d.id)}
                  className={`min-h-[44px] text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                    difficulty === d.id
                      ? 'bg-white text-[#2D231B] border-2 border-[#3E3228]'
                      : 'text-[#6B5B4E] border-2 border-transparent'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#6B5B4E] leading-relaxed">
              {difficulty === 'basic' && '數字較小、無複雜退位，適合剛學完觀念的新手熱身。'}
              {difficulty === 'standard' && '符合國小三年級課本與習作標準難度，包含常見餘數與退位。'}
              {difficulty === 'challenge' && '包含商中間／個位補 0、最大餘數邊界與進階應用題。'}
            </p>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#6B5B4E]">
              練習題數
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F4EAD8] border-2 border-[#3E3228] rounded-xl">
              {([5, 8, 10] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`min-h-[44px] text-xs font-bold rounded-lg math-num transition-colors whitespace-nowrap ${
                    questionCount === cnt
                      ? 'bg-white text-[#2D231B] border-2 border-[#3E3228]'
                      : 'text-[#6B5B4E] border-2 border-transparent'
                  }`}
                >
                  {cnt} 題
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t-2 border-dashed border-[#E5D8C3] space-y-2.5">
            <button
              type="button"
              onClick={handleStartStandard}
              className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl sketch-btn-primary text-base font-bold whitespace-nowrap"
            >
              開始本次練習
              <ArrowRight className="w-5 h-5" />
            </button>
            <p className="text-xs text-[#7D6B5D] text-center">
              平板與手機皆可直接使用大數字鍵與手寫草稿紙
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
