import { FormEvent, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  ERROR_TYPE_METADATA,
  UNIT_METADATA,
  gradeAnswer,
} from '../engine/divisionEngine';
import { ErrorFrequency, UnitStat } from '../hooks/useStudentProgress';
import {
  ConceptFocusTarget,
  DivisionQuestion,
  ErrorType,
  GradingResult,
  MistakeRecord,
  UserAnswerInput,
} from '../types/math';
import { MascotImage } from './MascotImage';
import { StepByStepTutorial } from './StepByStepTutorial';
import { WrongAnswerModal } from './WrongAnswerModal';

interface MistakesAndAnalyticsProps {
  mistakes: MistakeRecord[];
  summary: {
    totalAttempts: number;
    totalCorrect: number;
    accuracy: number;
    activeMistakes: number;
    masteredMistakes: number;
    unitStats: UnitStat[];
    rankedErrors: ErrorFrequency[];
    weakestUnits: UnitStat[];
  };
  onMarkMastered: (mistakeId: string) => void;
  onRemoveMistake: (mistakeId: string) => void;
  onClearAll: () => void;
  onRecordAttempt: (question: DivisionQuestion, result: GradingResult) => void;
  onLaunchPersonalizedForError: (errorType: ErrorType) => void;
  onStartDiagnostic: () => void;
  onGoToConceptLab: (target: ConceptFocusTarget) => void;
}

export function MistakesAndAnalytics({
  mistakes,
  summary,
  onMarkMastered,
  onRemoveMistake,
  onClearAll,
  onRecordAttempt,
  onLaunchPersonalizedForError,
  onStartDiagnostic,
  onGoToConceptLab,
}: MistakesAndAnalyticsProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'mastered'>(
    'active'
  );
  const [errorFilter, setErrorFilter] = useState<ErrorType | 'all'>('all');
  const [expandedTutorialId, setExpandedTutorialId] = useState<string | null>(
    null
  );
  const [retryId, setRetryId] = useState<string | null>(null);
  const [retryQ, setRetryQ] = useState('');
  const [retryR, setRetryR] = useState('');
  const [retrySingle, setRetrySingle] = useState('');
  const [retryFeedback, setRetryFeedback] = useState<GradingResult | null>(null);
  const [wrongModalPayload, setWrongModalPayload] = useState<{
    question: DivisionQuestion;
    result: GradingResult;
    userInput: UserAnswerInput;
  } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredMistakes = mistakes.filter((m) => {
    if (statusFilter === 'active' && m.mastered) return false;
    if (statusFilter === 'mastered' && !m.mastered) return false;
    if (errorFilter !== 'all' && m.errorType !== errorFilter) return false;
    return true;
  });

  const openRetry = (mistake: MistakeRecord) => {
    if (retryId === mistake.id) {
      setRetryId(null);
      setRetryFeedback(null);
      return;
    }
    setRetryId(mistake.id);
    setRetryQ('');
    setRetryR('');
    setRetrySingle('');
    setRetryFeedback(null);
  };

  const handleRetrySubmit = (e: FormEvent, mistake: MistakeRecord) => {
    e.preventDefault();
    const isSingle =
      mistake.question.answerMode === 'word_ceiling' ||
      mistake.question.answerMode === 'word_floor';
    if (isSingle && retrySingle.trim() === '') return;
    if (!isSingle && retryQ.trim() === '') return;

    const submittedInput: UserAnswerInput = {
      quotient: retryQ,
      remainder: retryR,
      singleAnswer: retrySingle,
    };
    const result = gradeAnswer(mistake.question, submittedInput);
    setRetryFeedback(result);
    onRecordAttempt(mistake.question, result);

    if (result.isCorrect) {
      onMarkMastered(mistake.id);
    } else {
      setExpandedTutorialId(mistake.id);
      setWrongModalPayload({
        question: mistake.question,
        result,
        userInput: submittedInput,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="sketch-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <MascotImage variant="owl" size="md" />
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#2589D8]">
              學習診斷中心 · 錯題本與弱點分析
            </p>
            <h1 className="text-xl sm:text-2xl font-black text-[#2D231B] tracking-tight">
              錯題記錄與加強分析
            </h1>
            <p className="text-xs sm:text-sm text-[#6B5B4E]">
              追蹤各單元熟練度與常犯錯誤，隨時回來重新訂正或生成專屬特訓。
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {summary.totalAttempts > 0 &&
            (confirmClear ? (
              <div className="flex items-center gap-2 bg-[#FDECE8] border-2 border-[#D94E41] rounded-xl px-3 py-1.5">
                <span className="text-xs text-[#9A2E23] font-bold">
                  確定清除？
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="min-h-[36px] px-2.5 py-1 text-xs font-bold text-white bg-[#D94E41] rounded-lg whitespace-nowrap"
                >
                  確定
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[36px] px-2 py-1 text-xs font-bold text-[#5C4D40] whitespace-nowrap"
                >
                  取消
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[44px] px-3.5 py-2 text-xs font-bold text-[#6B5B4E] hover:text-[#D94E41] bg-white border-2 border-[#D9CBB8] rounded-xl whitespace-nowrap"
              >
                重設紀錄
              </button>
            ))}
          <button
            type="button"
            onClick={onStartDiagnostic}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl sketch-btn-primary text-xs sm:text-sm font-bold whitespace-nowrap"
          >
            6 題能力診斷
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2x2 Mobile / 4-Column Desktop Metric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="sketch-card p-4 sm:p-5">
          <div className="text-xs font-bold text-[#6B5B4E]">累積練習題數</div>
          <div className="text-2xl sm:text-3xl font-black text-[#2D231B] math-num mt-1">
            {summary.totalAttempts}
            <span className="text-xs sm:text-sm font-bold text-[#8E7B68] ml-1">
              題
            </span>
          </div>
        </div>
        <div className="sketch-card p-4 sm:p-5">
          <div className="text-xs font-bold text-[#6B5B4E]">整體正確率</div>
          <div className="text-2xl sm:text-3xl font-black text-[#2589D8] math-num mt-1">
            {summary.totalAttempts > 0 ? `${summary.accuracy}%` : '—'}
          </div>
        </div>
        <div className="sketch-card p-4 sm:p-5">
          <div className="text-xs font-bold text-[#6B5B4E]">待訂正錯題</div>
          <div
            className={`text-2xl sm:text-3xl font-black math-num mt-1 ${
              summary.activeMistakes > 0 ? 'text-[#D94E41]' : 'text-[#1F9D63]'
            }`}
          >
            {summary.activeMistakes}
            <span className="text-xs sm:text-sm font-bold text-[#8E7B68] ml-1">
              題
            </span>
          </div>
        </div>
        <div className="sketch-card p-4 sm:p-5">
          <div className="text-xs font-bold text-[#6B5B4E]">已訂正精熟</div>
          <div className="text-2xl sm:text-3xl font-black text-[#1F9D63] math-num mt-1">
            {summary.masteredMistakes}
            <span className="text-xs sm:text-sm font-bold text-[#8E7B68] ml-1">
              題
            </span>
          </div>
        </div>
      </div>

      {/* Diagnostic Two-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Unit Mastery (5 cols) */}
        <div className="lg:col-span-5 sketch-card p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-black text-[#2D231B]">
              各單元熟練度分析
            </h2>
            <p className="text-xs text-[#6B5B4E] mt-0.5">
              正確率低於 80% 會標示為「建議加強」
            </p>
          </div>

          <div className="space-y-4">
            {summary.unitStats.map((stat) => {
              const meta = UNIT_METADATA[stat.unit];
              const statusLabel =
                stat.total === 0
                  ? '尚未練習'
                  : stat.accuracy >= 85
                    ? '已精熟'
                    : stat.accuracy >= 65
                      ? '持續練習'
                      : '建議加強';
              const statusColor =
                stat.total === 0
                  ? 'text-[#9A8978]'
                  : stat.accuracy >= 85
                    ? 'text-[#1F9D63]'
                    : stat.accuracy >= 65
                      ? 'text-[#D9820B]'
                      : 'text-[#D94E41]';
              const barColor =
                stat.total === 0
                  ? 'bg-[#E5D8C3]'
                  : stat.accuracy >= 85
                    ? 'bg-[#1F9D63]'
                    : stat.accuracy >= 65
                      ? 'bg-[#F29F05]'
                      : 'bg-[#D94E41]';

              return (
                <div key={stat.unit} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#2D231B]">{meta.shortLabel}</span>
                    <div className="flex items-center gap-1.5">
                      <span className={statusColor}>{statusLabel}</span>
                      <span className="text-[#C2B39F]" aria-hidden="true">
                        ·
                      </span>
                      <span className="math-num text-[#6B5B4E]">
                        {stat.total > 0
                          ? `${stat.accuracy}% (${stat.correct}/${stat.total})`
                          : '0 題'}
                      </span>
                    </div>
                  </div>
                  <div className="h-3 bg-[#F4EAD8] border border-[#3E3228] rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${stat.total > 0 ? stat.accuracy : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Error Pattern Diagnosis (7 cols) */}
        <div className="lg:col-span-7 sketch-card p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-black text-[#2D231B]">
              需要加強的地方：錯誤類型診斷
            </h2>
            <p className="text-xs text-[#6B5B4E] mt-0.5">
              針對每一種常犯錯誤，一鍵生成專屬三階段補強題
            </p>
          </div>

          {summary.rankedErrors.length === 0 ? (
            <div className="p-6 bg-[#FFF9EB] border-2 border-dashed border-[#D9CBB8] rounded-2xl text-center space-y-2">
              <p className="text-sm font-black text-[#2D231B]">
                {summary.totalAttempts === 0
                  ? '還沒有作答紀錄可供分析'
                  : '太棒了！目前沒有偵測到明顯弱點！'}
              </p>
              <p className="text-xs text-[#6B5B4E]">
                {summary.totalAttempts === 0
                  ? '先做一次 6 題能力診斷或單元練習，系統就會自動分析需要加強的觀念。'
                  : '可以繼續挑戰三位數直式或應用題來測試更高難度！'}
              </p>
            </div>
          ) : (
            <div className="divide-y-2 divide-dashed divide-[#EFE5D4]">
              {summary.rankedErrors.map((item) => (
                <div
                  key={item.errorType}
                  className="py-4 first:pt-0 last:pb-0 space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-[#D9820B] shrink-0" />
                      <h3 className="text-sm font-black text-[#2D231B]">
                        {item.meta.label}
                      </h3>
                      <span className="text-xs text-[#D94E41] font-black math-num">
                        （{item.count} 次）
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onLaunchPersonalizedForError(item.errorType)}
                      className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl sketch-btn-warm text-xs font-bold self-start sm:self-auto whitespace-nowrap shrink-0"
                    >
                      生成專屬補強練習
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-[#5C4D40] leading-relaxed">
                    <strong className="text-[#2D231B]">常見原因：</strong>
                    {item.meta.whyItHappens}
                  </p>
                  <p className="text-xs text-[#2D231B] leading-relaxed bg-[#FFF9EB] border-2 border-[#E5D8C3] rounded-xl px-3 py-2 font-medium">
                    <strong className="text-[#2589D8]">加強小秘訣：</strong>
                    {item.meta.remedyStrategy}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mistake Log List */}
      <div className="sketch-card overflow-hidden">
        <div className="px-5 py-4 border-b-2 border-[#3E3228] bg-[#FFF4D6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-black text-[#2D231B]">
              錯題記錄本（共 {mistakes.length} 題）
            </h2>
            <p className="text-xs text-[#6B5B4E] mt-0.5">
              點「重新訂正」答對後會自動標記為已精熟
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-white border-2 border-[#3E3228] rounded-xl">
              {(
                [
                  { id: 'active', label: `待訂正 (${summary.activeMistakes})` },
                  { id: 'mastered', label: `已訂正 (${summary.masteredMistakes})` },
                  { id: 'all', label: `全部 (${mistakes.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`min-h-[36px] px-2.5 py-1 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                    statusFilter === tab.id
                      ? 'bg-[#2589D8] text-white'
                      : 'text-[#6B5B4E] hover:text-[#2D231B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              aria-label="依錯誤類型篩選錯題"
              value={errorFilter}
              onChange={(e) =>
                setErrorFilter(e.target.value as ErrorType | 'all')
              }
              className="min-h-[42px] px-3 py-1.5 text-xs font-bold bg-white border-2 border-[#3E3228] rounded-xl text-[#2D231B] focus:outline-none focus:ring-2 focus:ring-[#2589D8]"
            >
              <option value="all">全部錯誤類型</option>
              {Object.values(ERROR_TYPE_METADATA).map((meta) => (
                <option key={meta.id} value={meta.id}>
                  {meta.shortLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredMistakes.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-black text-[#2D231B]">
              {mistakes.length === 0
                ? '目前錯題本是空的'
                : '此篩選條件下沒有錯題'}
            </p>
            <p className="text-xs text-[#6B5B4E]">
              {mistakes.length === 0
                ? '到「題目練習」完成測驗後，答錯的題目會自動記錄在這裡方便複習。'
                : '可以切換上方狀態頁籤檢視其他紀錄。'}
            </p>
          </div>
        ) : (
          <div className="divide-y-2 divide-[#EFE5D4]">
            {filteredMistakes.map((m) => {
              const q = m.question;
              const isTutorialOpen = expandedTutorialId === m.id;
              const isRetrying = retryId === m.id;
              const isSingle =
                q.answerMode === 'word_ceiling' ||
                q.answerMode === 'word_floor';

              return (
                <div key={m.id} className="p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6B5B4E]">
                        <span
                          className={`inline-flex items-center gap-1 ${
                            m.mastered ? 'text-[#1F9D63]' : 'text-[#D94E41]'
                          }`}
                        >
                          {m.mastered ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          {m.mastered ? '已訂正' : '待加強'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{UNIT_METADATA[q.unit].shortLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#9A5B00]">
                          {ERROR_TYPE_METADATA[m.errorType].label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="math-num">錯 {m.wrongCount} 次</span>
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

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-[#6B5B4E]">
                        <span>
                          上次作答：
                          <span className="math-num text-[#D94E41]">
                            {m.userDisplay}
                          </span>
                        </span>
                        <span>
                          正確答案：
                          <span className="math-num text-[#177A4C]">
                            {m.correctDisplay}
                          </span>
                        </span>
                      </div>

                      <p className="text-xs text-[#5C4D40] leading-relaxed">
                        {m.diagnosisDetail}
                      </p>
                    </div>

                    {/* Touch Buttons */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openRetry(m)}
                        className={`min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${
                          isRetrying
                            ? 'bg-[#3E3228] text-white border-2 border-[#3E3228]'
                            : 'sketch-btn-primary'
                        }`}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {isRetrying ? '關閉訂正' : '重新訂正'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedTutorialId(isTutorialOpen ? null : m.id)
                        }
                        className="min-h-[42px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl sketch-btn-secondary text-xs font-bold whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#2589D8]" />
                        步驟教學
                        {isTutorialOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveMistake(m.id)}
                        aria-label="從錯題本移除此題"
                        className="min-w-[42px] min-h-[42px] flex items-center justify-center text-[#8E7B68] hover:text-[#D94E41] rounded-xl border-2 border-[#E5D8C3] hover:border-[#D94E41] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Inline Re-Attempt Form */}
                  {isRetrying && (
                    <form
                      onSubmit={(e) => handleRetrySubmit(e, m)}
                      className="p-4 bg-[#FFF9EB] border-2 border-[#3E3228] rounded-2xl space-y-3"
                    >
                      <div className="text-xs font-black text-[#2D231B]">
                        重新作答訂正（答對即標記為「已訂正」）
                      </div>
                      <div className="flex flex-wrap items-end gap-3">
                        {isSingle ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              inputMode="numeric"
                              value={retrySingle}
                              onChange={(e) => setRetrySingle(e.target.value)}
                              placeholder="輸入答案"
                              className="w-28 h-12 px-3 text-lg font-black math-num bg-white border-2 border-[#3E3228] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2589D8]"
                            />
                            <span className="text-sm font-bold text-[#2D231B]">
                              {q.quotientUnit}
                            </span>
                          </div>
                        ) : (
                          <>
                            <div>
                              <label className="block text-[11px] font-bold text-[#6B5B4E] mb-1">
                                商
                              </label>
                              <input
                                type="number"
                                inputMode="numeric"
                                value={retryQ}
                                onChange={(e) => setRetryQ(e.target.value)}
                                placeholder="商"
                                className="w-24 h-12 px-3 text-lg font-black math-num bg-white border-2 border-[#3E3228] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2589D8]"
                              />
                            </div>
                            <span className="pb-2.5 text-[#8E7B68] font-black text-lg">
                              ⋯
                            </span>
                            <div>
                              <label className="block text-[11px] font-bold text-[#6B5B4E] mb-1">
                                餘數（整除留空）
                              </label>
                              <input
                                type="number"
                                inputMode="numeric"
                                value={retryR}
                                onChange={(e) => setRetryR(e.target.value)}
                                placeholder="0"
                                className="w-24 h-12 px-3 text-lg font-black math-num bg-white border-2 border-[#3E3228] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2589D8]"
                              />
                            </div>
                          </>
                        )}
                        <button
                          type="submit"
                          className="h-12 px-5 rounded-xl sketch-btn-primary text-xs sm:text-sm font-bold whitespace-nowrap"
                        >
                          批改訂正
                        </button>
                      </div>

                      {retryFeedback && (
                        <div
                          className={`p-3 rounded-xl border-2 text-xs font-bold flex items-start gap-2 ${
                            retryFeedback.isCorrect
                              ? 'bg-[#E9F9F0] border-[#1F9D63] text-[#177A4C]'
                              : 'bg-[#FDECE8] border-[#D94E41] text-[#9A2E23]'
                          }`}
                        >
                          {retryFeedback.isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <span>{retryFeedback.diagnosisTitle}</span>
                            <span className="ml-1.5 font-medium text-[#2D231B]">
                              {retryFeedback.diagnosisDetail}
                            </span>
                          </div>
                        </div>
                      )}
                    </form>
                  )}

                  {isTutorialOpen && <StepByStepTutorial question={q} compact />}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {wrongModalPayload && (
        <WrongAnswerModal
          open={true}
          question={wrongModalPayload.question}
          result={wrongModalPayload.result}
          userInput={wrongModalPayload.userInput}
          onClose={() => setWrongModalPayload(null)}
          onGoToConceptLab={(target) => {
            setWrongModalPayload(null);
            onGoToConceptLab(target);
          }}
        />
      )}
    </div>
  );
}
