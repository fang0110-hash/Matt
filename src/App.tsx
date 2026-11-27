/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  Library,
  PenLine,
} from 'lucide-react';
import { ConceptLab } from './components/ConceptLab';
import { MistakesAndAnalytics } from './components/MistakesAndAnalytics';
import { PersonalizedPractice } from './components/PersonalizedPractice';
import { PracticeArena } from './components/PracticeArena';
import { QuestionBankView } from './components/QuestionBankView';
import { useStudentProgress } from './hooks/useStudentProgress';
import {
  AppSection,
  ConceptFocusTarget,
  DivisionQuestion,
  ErrorType,
} from './types/math';

const NAV_ITEMS: {
  id: AppSection;
  label: string;
  mobileLabel: string;
  icon: typeof Compass;
}[] = [
  { id: 'concepts', label: '觀念練習', mobileLabel: '觀念', icon: Compass },
  { id: 'practice', label: '題目練習', mobileLabel: '練習', icon: PenLine },
  { id: 'personalized', label: '個人化進階', mobileLabel: '進階', icon: BookOpen },
  { id: 'bank', label: '練習題庫', mobileLabel: '題庫', icon: Library },
  { id: 'analytics', label: '錯題與分析', mobileLabel: '錯題', icon: BarChart3 },
];

export default function App() {
  const [section, setSection] = useState<AppSection>('concepts');

  // Cross-section handoff state
  const [customBankQuestions, setCustomBankQuestions] = useState<
    DivisionQuestion[] | null
  >(null);
  const [customBankTitle, setCustomBankTitle] = useState('');
  const [autoLaunchDiagnostic, setAutoLaunchDiagnostic] = useState(false);
  const [preselectedError, setPreselectedError] = useState<ErrorType | null>(
    null
  );
  const [conceptFocusTarget, setConceptFocusTarget] =
    useState<ConceptFocusTarget | null>(null);

  const {
    mistakes,
    summary,
    recordAttempt,
    markMistakeMastered,
    removeMistake,
    clearAllProgress,
  } = useStudentProgress();

  const navigateTo = (target: AppSection) => {
    setSection(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartCustomPractice = (
    questions: DivisionQuestion[],
    title: string
  ) => {
    setCustomBankQuestions(questions);
    setCustomBankTitle(title);
    navigateTo('practice');
  };

  const handleStartDiagnostic = () => {
    setCustomBankQuestions(null);
    setAutoLaunchDiagnostic(true);
    navigateTo('practice');
  };

  const handleLaunchPersonalizedForError = (errorType: ErrorType) => {
    setPreselectedError(errorType);
    navigateTo('personalized');
  };

  const handleGoToConceptLab = (target: ConceptFocusTarget) => {
    setConceptFocusTarget(target);
    navigateTo('concepts');
  };

  return (
    <div className="min-h-screen flex flex-col text-[#2D231B]">
      {/* Strict 3-Zone Top Bar (Compact 52px on Mobile, 64px on Tablet/Desktop) */}
      <header className="sticky top-0 z-30 bg-[#FFFBF2]/95 backdrop-blur-md border-b-2 border-[#3E3228]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-13 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('concepts')}
            className="text-lg sm:text-xl font-black tracking-tight text-[#2D231B] hover:text-[#2589D8] transition-colors whitespace-nowrap shrink-0"
          >
            除法實驗室
          </button>

          {/* Zone 2: 5 Clean Single-Line Text Navigation Links (Tablet & Desktop) */}
          <nav
            aria-label="主導覽列"
            className="hidden md:flex items-center gap-6 text-sm font-bold"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`py-5 border-b-[3px] transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#2589D8] text-[#2589D8]'
                      : 'border-transparent text-[#6B5B4E] hover:text-[#2D231B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleStartDiagnostic}
              className="min-h-[40px] md:min-h-[42px] px-4 py-1.5 rounded-xl sketch-btn-primary text-xs sm:text-sm font-bold whitespace-nowrap shrink-0"
            >
              開始測驗
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container (Generous bottom clearance for Mobile Thumb Bar) */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-5 sm:pt-8 pb-24 md:pb-12">
        {section === 'concepts' && (
          <ConceptLab
            onStartPractice={() => navigateTo('practice')}
            focusTarget={conceptFocusTarget}
            onClearFocusTarget={() => setConceptFocusTarget(null)}
          />
        )}

        {section === 'practice' && (
          <PracticeArena
            onRecordAttempt={recordAttempt}
            onGoPersonalized={() => navigateTo('personalized')}
            onGoAnalytics={() => navigateTo('analytics')}
            onGoToConceptLab={handleGoToConceptLab}
            customQuestions={customBankQuestions}
            customTitle={customBankTitle}
            onClearCustom={() => {
              setCustomBankQuestions(null);
              setCustomBankTitle('');
            }}
            autoLaunchDiagnostic={autoLaunchDiagnostic}
            onConsumedAutoLaunch={() => setAutoLaunchDiagnostic(false)}
          />
        )}

        {section === 'personalized' && (
          <PersonalizedPractice
            rankedErrors={summary.rankedErrors}
            preselectedError={preselectedError}
            onConsumedPreselect={() => setPreselectedError(null)}
            onRecordAttempt={recordAttempt}
            onStartDiagnostic={handleStartDiagnostic}
            onGoAnalytics={() => navigateTo('analytics')}
            onGoToConceptLab={handleGoToConceptLab}
          />
        )}

        {section === 'bank' && (
          <QuestionBankView onStartCustomPractice={handleStartCustomPractice} />
        )}

        {section === 'analytics' && (
          <MistakesAndAnalytics
            mistakes={mistakes}
            summary={summary}
            onMarkMastered={markMistakeMastered}
            onRemoveMistake={removeMistake}
            onClearAll={clearAllProgress}
            onRecordAttempt={recordAttempt}
            onLaunchPersonalizedForError={handleLaunchPersonalizedForError}
            onStartDiagnostic={handleStartDiagnostic}
            onGoToConceptLab={handleGoToConceptLab}
          />
        )}
      </main>

      {/* Desktop Quiet Footer */}
      <footer className="hidden md:block border-t-2 border-[#E5D8C3] bg-[#FFFDF8]">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-2 text-xs font-medium text-[#7D6B5D]">
          <span>除法實驗室 · 國小三年級數學互動練習本</span>
          <span>
            學習紀錄自動儲存於本機
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            累計作答{' '}
            <span className="math-num font-bold text-[#2D231B]">
              {summary.totalAttempts}
            </span>{' '}
            題
          </span>
        </div>
      </footer>

      {/* Mobile & Portrait-Tablet Ergonomic Bottom Thumb Tab Bar (60px height, <=15% cap with 52px header) */}
      <nav
        aria-label="行動版底部導覽列"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFBF2]/95 backdrop-blur-md border-t-2 border-[#3E3228] pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-15 px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                  isActive
                    ? 'text-[#2589D8] font-black'
                    : 'text-[#6B5B4E] hover:text-[#2D231B] font-bold'
                }`}
              >
                <Icon
                  className="w-5 h-5 shrink-0"
                  strokeWidth={isActive ? 2.6 : 2}
                />
                <span className="text-[11px] leading-none whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
