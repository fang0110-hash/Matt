import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Play,
  Plus,
  Search,
  Square,
} from 'lucide-react';
import { QUESTION_BANK } from '../data/questionBank';
import {
  UNIT_METADATA,
  UNIT_ORDER,
  formatDivisionAnswer,
  generateQuestionForUnit,
} from '../engine/divisionEngine';
import {
  DifficultyLevel,
  DivisionQuestion,
  DivisionUnit,
} from '../types/math';
import { StepByStepTutorial } from './StepByStepTutorial';

interface QuestionBankViewProps {
  onStartCustomPractice: (questions: DivisionQuestion[], title: string) => void;
}

const DIFF_LABELS: Record<DifficultyLevel, string> = {
  basic: '基礎',
  standard: '標準',
  challenge: '挑戰',
};

export function QuestionBankView({
  onStartCustomPractice,
}: QuestionBankViewProps) {
  const [unitFilter, setUnitFilter] = useState<DivisionUnit | 'all'>('all');
  const [diffFilter, setDiffFilter] = useState<DifficultyLevel | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [extraQuestions, setExtraQuestions] = useState<DivisionQuestion[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [revealedAnswerIds, setRevealedAnswerIds] = useState<
    Record<string, boolean>
  >({});

  const allQuestions = useMemo(
    () => [...extraQuestions, ...QUESTION_BANK],
    [extraQuestions]
  );

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allQuestions.filter((item) => {
      if (unitFilter !== 'all' && item.unit !== unitFilter) return false;
      if (diffFilter !== 'all' && item.difficulty !== diffFilter) return false;
      if (q) {
        const hay = `${item.dividend}÷${item.divisor} ${item.dividend}/${item.divisor} ${item.skillTag} ${item.prompt ?? ''} ${UNIT_METADATA[item.unit].label}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allQuestions, unitFilter, diffFilter, searchQuery]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleGenerateMore = () => {
    const targetUnit =
      unitFilter === 'all'
        ? UNIT_ORDER[Math.floor(Math.random() * UNIT_ORDER.length)]
        : unitFilter;
    const targetDiff: DifficultyLevel =
      diffFilter === 'all' ? 'standard' : diffFilter;
    const generated = [
      generateQuestionForUnit(targetUnit, targetDiff),
      generateQuestionForUnit(targetUnit, targetDiff),
      generateQuestionForUnit(targetUnit, targetDiff),
    ];
    setExtraQuestions((prev) => [...generated, ...prev]);
  };

  const handleLaunchSelected = () => {
    const picked = allQuestions.filter((q) => selectedIds.includes(q.id));
    if (picked.length === 0) return;
    onStartCustomPractice(picked, `題庫自選練習卷（${picked.length} 題）`);
  };

  const handleLaunchFiltered = () => {
    const subset = filteredQuestions.slice(0, 8);
    if (subset.length === 0) return;
    const label =
      unitFilter === 'all'
        ? '題庫精選練習'
        : `${UNIT_METADATA[unitFilter].shortLabel}題庫練習`;
    onStartCustomPractice(subset, label);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="sketch-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-[#2589D8]">
            完整分類題庫 · 共 {allQuestions.length} 題
          </p>
          <h1 className="text-xl sm:text-2xl font-black text-[#2D231B] tracking-tight">
            國小三年級除法練習題庫
          </h1>
          <p className="text-xs sm:text-sm text-[#6B5B4E]">
            依單元與難度篩選題目，每題皆附詳細直式步驟教學，也能勾選自組練習卷。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleGenerateMore}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl sketch-btn-secondary text-xs font-bold whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-[#2589D8]" />
            隨機新增 3 題
          </button>

          {selectedIds.length > 0 ? (
            <button
              type="button"
              onClick={handleLaunchSelected}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl sketch-btn-primary text-xs sm:text-sm font-bold whitespace-nowrap"
            >
              練習已勾選（{selectedIds.length} 題）
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleLaunchFiltered}
              disabled={filteredQuestions.length === 0}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl sketch-btn-primary text-xs sm:text-sm font-bold disabled:opacity-40 whitespace-nowrap"
            >
              練習目前篩選（最多 8 題）
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="sketch-card p-4 space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Scrollable Unit Tabs */}
          <div className="flex items-center gap-1 p-1 bg-[#F4EAD8] border-2 border-[#3E3228] rounded-xl overflow-x-auto">
            <button
              type="button"
              onClick={() => setUnitFilter('all')}
              className={`min-h-[40px] px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                unitFilter === 'all'
                  ? 'bg-white text-[#2D231B] border-2 border-[#3E3228]'
                  : 'text-[#6B5B4E] border-2 border-transparent'
              }`}
            >
              全部單元
            </button>
            {UNIT_ORDER.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitFilter(u)}
                className={`min-h-[40px] px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  unitFilter === u
                    ? 'bg-white text-[#2D231B] border-2 border-[#3E3228]'
                    : 'text-[#6B5B4E] border-2 border-transparent'
                }`}
              >
                {UNIT_METADATA[u].shortLabel}
              </button>
            ))}
          </div>

          {/* Difficulty Filter */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-[#F4EAD8] border-2 border-[#3E3228] rounded-xl shrink-0">
            {(
              [
                { id: 'all', label: '全難度' },
                { id: 'basic', label: '基礎' },
                { id: 'standard', label: '標準' },
                { id: 'challenge', label: '挑戰' },
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDiffFilter(d.id)}
                className={`min-h-[40px] px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  diffFilter === d.id
                    ? 'bg-white text-[#2D231B] border-2 border-[#3E3228]'
                    : 'text-[#6B5B4E] border-2 border-transparent'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search Input */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t-2 border-dashed border-[#EFE5D4]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8E7B68] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜尋算式（如 315÷3）或關鍵字（補 0、進一法）..."
              className="w-full min-h-[44px] pl-10 pr-3 py-2 text-xs sm:text-sm bg-[#FFFDF8] border-2 border-[#D9CBB8] rounded-xl focus:outline-none focus:border-[#2589D8]"
            />
          </div>

          <div className="flex items-center gap-3 text-xs font-bold text-[#6B5B4E]">
            <span className="math-num">顯示 {filteredQuestions.length} 題</span>
            {selectedIds.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-[#2589D8] hover:underline"
                >
                  清除已勾選（{selectedIds.length}）
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Question List */}
      <div className="sketch-card overflow-hidden">
        {filteredQuestions.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-black text-[#2D231B]">
              找不到符合條件的題目
            </p>
            <p className="text-xs text-[#6B5B4E]">
              請切換單元、清除搜尋文字，或按上方「隨機新增 3 題」。
            </p>
          </div>
        ) : (
          <div className="divide-y-2 divide-[#EFE5D4]">
            {filteredQuestions.map((q) => {
              const isSelected = selectedIds.includes(q.id);
              const isExpanded = expandedId === q.id;
              const isAnswerShown = !!revealedAnswerIds[q.id];
              const ansText =
                q.answerMode === 'word_ceiling' || q.answerMode === 'word_floor'
                  ? `${q.expectedSingleAnswer} ${q.quotientUnit ?? ''}（算式 ${formatDivisionAnswer(q.quotient, q.remainder)}）`
                  : formatDivisionAnswer(q.quotient, q.remainder);

              return (
                <div key={q.id} className="p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleSelect(q.id)}
                        aria-label={isSelected ? '取消勾選此題' : '勾選此題加入練習卷'}
                        className="min-w-[44px] min-h-[44px] -ml-2 -mt-2 flex items-center justify-center text-[#8E7B68] hover:text-[#2589D8] shrink-0"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-6 h-6 text-[#2589D8]" />
                        ) : (
                          <Square className="w-6 h-6" />
                        )}
                      </button>

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6B5B4E]">
                          <span className="text-[#2D231B]">
                            {UNIT_METADATA[q.unit].shortLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>難度：{DIFF_LABELS[q.difficulty]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{q.skillTag}</span>
                        </div>

                        {q.prompt ? (
                          <p className="text-sm sm:text-base font-bold text-[#2D231B] leading-relaxed">
                            {q.prompt}
                          </p>
                        ) : (
                          <p className="text-2xl font-black text-[#2D231B] math-num">
                            {q.dividend} ÷ {q.divisor} = ?
                          </p>
                        )}

                        {isAnswerShown && (
                          <p className="text-xs font-bold text-[#177A4C] pt-0.5">
                            標準答案：
                            <span className="math-num font-black">{ansText}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Touch Row Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedAnswerIds((prev) => ({
                            ...prev,
                            [q.id]: !prev[q.id],
                          }))
                        }
                        className="min-h-[42px] px-3 py-1.5 rounded-xl bg-white border-2 border-[#D9CBB8] hover:border-[#3E3228] text-xs font-bold text-[#5C4D40] whitespace-nowrap"
                      >
                        {isAnswerShown ? '隱藏答案' : '看答案'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : q.id)}
                        className="min-h-[42px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl sketch-btn-secondary text-xs font-bold whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#2589D8]" />
                        步驟教學
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onStartCustomPractice([q], `單題練習：${q.skillTag}`)
                        }
                        className="min-h-[42px] inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl sketch-btn-primary text-xs font-bold whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5" />
                        練這題
                      </button>
                    </div>
                  </div>

                  {isExpanded && <StepByStepTutorial question={q} compact />}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
