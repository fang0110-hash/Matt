import { PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Hand,
  Minus,
  Plus,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { ConceptFocusTarget } from '../types/math';
import { MascotImage } from './MascotImage';

interface ConceptLabProps {
  onStartPractice: () => void;
  focusTarget?: ConceptFocusTarget | null;
  onClearFocusTarget?: () => void;
}

type ConceptStage = 'sharing' | 'inverse' | 'checkpoint';
type HandItemType = 'apple' | 'cookie' | 'star';

interface ConceptQuizItem {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface DragState {
  source: 'basket' | { plateIdx: number };
  tokenIndex: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isDragging: boolean;
  hoverTarget: 'basket' | number | null;
}

const CONCEPT_CHECKPOINTS: ConceptQuizItem[] = [
  {
    id: 'cp-1',
    topic: '餘數規則',
    question: '在一個除法算式中，如果除數是 6，那麼餘數「最大」可能是多少？',
    options: ['4', '5', '6', '7'],
    correctIndex: 1,
    explanation:
      '餘數一定要比除數小！除數是 6，剩下的數量如果達到 6 就可以再分 1 份，所以最大餘數是 6 − 1 = 5。',
  },
  {
    id: 'cp-2',
    topic: '驗算檢查',
    question: '小明算 37 ÷ 5 = 6 ⋯ 7，請用「餘數觀念」判斷哪裡出錯了？',
    options: [
      '算得完全正確',
      '商太大了，應該改成 5',
      '餘數 7 比除數 5 還大，還可以再分 1 份，商應為 7、餘數 2',
      '37 不能除以 5',
    ],
    correctIndex: 2,
    explanation:
      '剩下的 7 裡面還有 1 個 5（7 − 5 = 2），所以商應該加 1 變成 7，餘數是 2。驗算：5 × 7 + 2 = 37。',
  },
  {
    id: 'cp-3',
    topic: '等分除與包含除',
    question:
      '「24 顆蘋果，每 6 顆裝成 1 袋，可以裝成 4 袋」這個情境屬於哪一種除法？',
    options: [
      '分裝（包含除）：知道每份有幾個，求可以裝幾份',
      '平分（等分除）：知道要分幾份，求每份有幾個',
      '這不是除法問題',
      '以上皆非',
    ],
    correctIndex: 0,
    explanation:
      '題目告訴我們「每 6 顆裝 1 袋」，問可以裝幾袋，屬於「分裝（包含除）」；算式同樣是 24 ÷ 6 = 4。',
  },
  {
    id: 'cp-4',
    topic: '乘除互逆',
    question: '已知 8 × 7 + 3 = 59，那麼 59 ÷ 8 的商和餘數分別是多少？',
    options: [
      '商 8，餘數 3',
      '商 7，餘數 3',
      '商 7，餘數 8',
      '商 6，餘數 11',
    ],
    correctIndex: 1,
    explanation:
      '因為 除數 × 商 + 餘數 = 被除數，除數是 8 且 3 < 8，所以商是 7，餘數是 3。',
  },
  {
    id: 'cp-5',
    topic: '商補 0 觀念',
    question:
      '計算 62 ÷ 3 時，十位分完商寫 2，把個位 2 放下來後發現不夠除以 3，這時候商的個位要寫什麼？',
    options: [
      '什麼都不寫，答案是 2 ⋯ 2',
      '補寫 0，答案是 20 ⋯ 2',
      '補寫 1，答案是 21 ⋯ 2',
      '把十位的 2 改掉',
    ],
    correctIndex: 1,
    explanation:
      '拉下來不夠除時，一定要在對應的位數補 0 佔位！驗算：3 × 20 + 2 = 62，如果是 2 就變成 3 × 2 + 2 = 8，差很多喔。',
  },
  {
    id: 'cp-6',
    topic: '應用題餘數判斷',
    question:
      '26 位同學去露營，每頂帳篷最多睡 4 人，算出 26 ÷ 4 = 6 ⋯ 2，請問「至少」要搭幾頂帳篷？',
    options: [
      '6 頂（剩下的 2 人不用帳篷）',
      '7 頂（剩下的 2 人也要再多搭 1 頂）',
      '8 頂',
      '4 頂',
    ],
    correctIndex: 1,
    explanation:
      '全部同學都要有帳篷睡，剩下的 2 人雖然睡不滿 1 頂，還是要再多搭 1 頂，所以 6 + 1 = 7 頂（餘數進一法）。',
  },
];

function HandDrawnToken({
  type,
  size = 'md',
  muted = false,
}: {
  type: HandItemType;
  size?: 'sm' | 'md' | 'lg';
  muted?: boolean;
}) {
  const dim =
    size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-9 h-9' : 'w-6 h-6';

  if (type === 'apple') {
    return (
      <svg
        viewBox="0 0 28 28"
        className={`${dim} shrink-0 ${muted ? 'opacity-65' : ''}`}
        aria-hidden="true"
      >
        <path
          d="M14 7 C14 4 17 3 18.5 3.5"
          stroke="#4E3829"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M14.5 6.5 C17 4.5 20.5 5 20 7.5 C18 8.5 15.5 8 14.5 6.5 Z"
          fill="#4CB872"
          stroke="#2D231B"
          strokeWidth="1.5"
        />
        <path
          d="M14 8 C10 6.5 5 9.5 5.5 15.5 C6 21.5 10 24.5 13 23.5 C13.7 23.2 14.3 23.2 15 23.5 C18 24.5 22 21.5 22.5 15.5 C23 9.5 18 6.5 14 8 Z"
          fill="#EC6454"
          stroke="#2D231B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <ellipse
          cx="10.2"
          cy="13"
          rx="1.5"
          ry="2.6"
          fill="#FFD3CC"
          transform="rotate(-15 10.2 13)"
        />
      </svg>
    );
  }
  if (type === 'cookie') {
    return (
      <svg
        viewBox="0 0 28 28"
        className={`${dim} shrink-0 ${muted ? 'opacity-65' : ''}`}
        aria-hidden="true"
      >
        <circle
          cx="14"
          cy="14"
          r="10"
          fill="#E9B872"
          stroke="#2D231B"
          strokeWidth="1.8"
        />
        <circle cx="10.5" cy="11" r="1.4" fill="#4E3422" />
        <circle cx="17.5" cy="11.5" r="1.3" fill="#4E3422" />
        <circle cx="13.5" cy="16.5" r="1.5" fill="#4E3422" />
        <circle cx="18" cy="17.5" r="1.1" fill="#4E3422" />
        <circle cx="9.5" cy="17" r="1.1" fill="#4E3422" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 28 28"
      className={`${dim} shrink-0 ${muted ? 'opacity-65' : ''}`}
      aria-hidden="true"
    >
      <path
        d="M14 3.5 L17 10.2 L24.2 11 L18.8 15.8 L20.3 23 L14 19.3 L7.7 23 L9.2 15.8 L3.8 11 L11 10.2 Z"
        fill="#F8C63D"
        stroke="#2D231B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ITEM_META: Record<HandItemType, { label: string; unit: string }> = {
  apple: { label: '蘋果', unit: '顆' },
  cookie: { label: '餅乾', unit: '塊' },
  star: { label: '星星', unit: '顆' },
};

export function ConceptLab({
  onStartPractice,
  focusTarget,
  onClearFocusTarget,
}: ConceptLabProps) {
  const [stage, setStage] = useState<ConceptStage>('sharing');

  // Stage 1: Visual Direct Drag-and-Drop & Tap-to-Place Sandbox
  const [totalItems, setTotalItems] = useState(14);
  const [divisor, setDivisor] = useState(4);
  const [itemType, setItemType] = useState<HandItemType>('apple');
  const [divisionMeaning, setDivisionMeaning] = useState<'partitive' | 'quotitive'>('partitive');

  // Partitive mode: counts per plate (length = divisor)
  const [trayCounts, setTrayCounts] = useState<number[]>(() => [0, 0, 0, 0]);
  // Quotitive mode: counts per bag (each bag holds up to `divisor`, dynamically opens next bag)
  const [bagCounts, setBagCounts] = useState<number[]>([0]);

  // Tap-to-pick selection state (when child taps an item in basket, then taps a plate/bag!)
  const [pickedBasketToken, setPickedBasketToken] = useState<number | null>(null);

  // Pointer drag state for smooth touch & mouse dragging
  const [dragState, setDragState] = useState<DragState | null>(null);
  const dropZoneRefs = useRef<Record<string, HTMLElement | null>>({});

  const exactQuotient = Math.floor(totalItems / divisor);
  const exactRemainder = totalItems % divisor;

  const totalPlacedPartitive = trayCounts.reduce((sum, n) => sum + n, 0);
  const totalPlacedQuotitive = bagCounts.reduce((sum, n) => sum + n, 0);

  const remainingCount =
    divisionMeaning === 'partitive'
      ? Math.max(0, totalItems - totalPlacedPartitive)
      : Math.max(0, totalItems - totalPlacedQuotitive);

  const minTrayCount = trayCounts.length > 0 ? Math.min(...trayCounts) : 0;
  const maxTrayCount = trayCounts.length > 0 ? Math.max(...trayCounts) : 0;
  const isEvenlyDistributed = minTrayCount === maxTrayCount;

  const fullBagsCount = bagCounts.filter((c) => c === divisor).length;
  const hasPartialBag = bagCounts.some((c) => c > 0 && c < divisor);

  const isFinishedSharing =
    divisionMeaning === 'partitive'
      ? isEvenlyDistributed &&
        remainingCount < divisor &&
        minTrayCount === exactQuotient
      : fullBagsCount === exactQuotient && !hasPartialBag && remainingCount < divisor;

  const resetDistribution = (nextDiv: number) => {
    setTrayCounts(Array(nextDiv).fill(0));
    setBagCounts([0]);
    setPickedBasketToken(null);
    setDragState(null);
  };

  const handleParamChange = (newTotal: number, newDiv: number) => {
    const clampedTotal = Math.max(6, Math.min(28, newTotal));
    const clampedDiv = Math.max(2, Math.min(8, newDiv));
    setTotalItems(clampedTotal);
    setDivisor(clampedDiv);
    resetDistribution(clampedDiv);
  };

  // Helper to update bags cleanly: ensure there's always 1 open bag if enough items remain or last bag is full
  const normalizeBags = (nextBags: number[], nextRemaining: number): number[] => {
    // Keep non-empty bags plus at most 1 empty bag if remaining >= 1
    const trimmed = [...nextBags];
    while (trimmed.length > 1 && trimmed[trimmed.length - 1] === 0 && trimmed[trimmed.length - 2] < divisor) {
      trimmed.pop();
    }
    const last = trimmed[trimmed.length - 1] ?? 0;
    if (last === divisor && nextRemaining > 0 && trimmed.length < exactQuotient + 1) {
      trimmed.push(0);
    }
    if (trimmed.length === 0) return [0];
    return trimmed;
  };

  // Move 1 item from basket -> plate/bag index
  const moveBasketToSlot = (slotIdx: number) => {
    if (remainingCount <= 0) return;
    if (divisionMeaning === 'partitive') {
      setTrayCounts((prev) =>
        prev.map((c, idx) => (idx === slotIdx ? c + 1 : c))
      );
    } else {
      setBagCounts((prev) => {
        if ((prev[slotIdx] ?? 0) >= divisor) return prev;
        const next = prev.map((c, idx) => (idx === slotIdx ? c + 1 : c));
        const nextRem = totalItems - next.reduce((a, b) => a + b, 0);
        return normalizeBags(next, nextRem);
      });
    }
    setPickedBasketToken(null);
  };

  // Move 1 item from plate/bag index -> basket
  const moveSlotToBasket = (slotIdx: number) => {
    if (divisionMeaning === 'partitive') {
      setTrayCounts((prev) =>
        prev.map((c, idx) => (idx === slotIdx && c > 0 ? c - 1 : c))
      );
    } else {
      setBagCounts((prev) => {
        const next = prev.map((c, idx) => (idx === slotIdx && c > 0 ? c - 1 : c));
        const nextRem = totalItems - next.reduce((a, b) => a + b, 0);
        return normalizeBags(next, nextRem);
      });
    }
  };

  // Move 1 item directly from one plate/bag -> another plate/bag
  const moveSlotToSlot = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) return;
    if (divisionMeaning === 'partitive') {
      setTrayCounts((prev) => {
        if ((prev[fromIdx] ?? 0) <= 0) return prev;
        return prev.map((c, idx) => {
          if (idx === fromIdx) return c - 1;
          if (idx === toIdx) return c + 1;
          return c;
        });
      });
    } else {
      setBagCounts((prev) => {
        if ((prev[fromIdx] ?? 0) <= 0 || (prev[toIdx] ?? 0) >= divisor) return prev;
        const next = prev.map((c, idx) => {
          if (idx === fromIdx) return c - 1;
          if (idx === toIdx) return c + 1;
          return c;
        });
        const nextRem = totalItems - next.reduce((a, b) => a + b, 0);
        return normalizeBags(next, nextRem);
      });
    }
  };

  // Hit test pointer coordinates against registered drop zones (works reliably on iOS/Android/Desktop)
  const hitTestDropZone = (x: number, y: number): 'basket' | number | null => {
    const entries = Object.entries(dropZoneRefs.current);
    for (const [key, el] of entries) {
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      // Slight generous 6px padding around compact plates for forgiving kid finger drops
      if (
        x >= rect.left - 6 &&
        x <= rect.right + 6 &&
        y >= rect.top - 6 &&
        y <= rect.bottom + 6
      ) {
        if (key === 'basket') return 'basket';
        if (key.startsWith('slot-')) {
          return Number(key.replace('slot-', ''));
        }
      }
    }
    return null;
  };

  const handleTokenPointerDown = (
    e: ReactPointerEvent<HTMLButtonElement>,
    source: 'basket' | { plateIdx: number },
    tokenIndex: number
  ) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragState({
      source,
      tokenIndex,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      isDragging: false,
      hoverTarget: null,
    });
  };

  const handleTokenPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    const movedEnough = dragState.isDragging || Math.hypot(dx, dy) > 8;
    const hoverTarget = movedEnough ? hitTestDropZone(e.clientX, e.clientY) : null;

    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            isDragging: movedEnough,
            hoverTarget,
          }
        : null
    );
  };

  const handleTokenPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    const current = dragState;
    setDragState(null);

    if (current.isDragging) {
      const target = hitTestDropZone(e.clientX, e.clientY);
      if (current.source === 'basket') {
        if (typeof target === 'number') {
          moveBasketToSlot(target);
        }
      } else {
        const fromIdx = current.source.plateIdx;
        if (target === 'basket') {
          moveSlotToBasket(fromIdx);
        } else if (typeof target === 'number') {
          moveSlotToSlot(fromIdx, target);
        }
      }
      return;
    }

    // Was a clean TAP (not a drag)
    if (current.source === 'basket') {
      // Toggle picking this basket item so child can tap any plate to place it!
      setPickedBasketToken((prev) =>
        prev === current.tokenIndex ? null : current.tokenIndex
      );
    } else {
      // Tapped an item inside a plate: return it to basket!
      moveSlotToBasket(current.source.plateIdx);
    }
  };

  const handleDealOneRound = () => {
    setPickedBasketToken(null);
    if (divisionMeaning === 'partitive') {
      if (remainingCount < divisor) return;
      if (!isEvenlyDistributed) {
        const neededToLevel = trayCounts.reduce(
          (acc, c) => acc + (maxTrayCount - c),
          0
        );
        if (neededToLevel <= remainingCount) {
          setTrayCounts(Array(divisor).fill(maxTrayCount));
          return;
        }
      }
      setTrayCounts((prev) => prev.map((c) => c + 1));
    } else {
      if (remainingCount < divisor) return;
      // Fill the first non-full bag completely
      setBagCounts((prev) => {
        const next = [...prev];
        const openIdx = next.findIndex((c) => c < divisor);
        if (openIdx >= 0) {
          const need = divisor - next[openIdx];
          if (remainingCount >= need) {
            next[openIdx] = divisor;
          }
        } else {
          next.push(divisor);
        }
        const nextRem = totalItems - next.reduce((a, b) => a + b, 0);
        return normalizeBags(next, nextRem);
      });
    }
  };

  const handleDealAll = () => {
    setPickedBasketToken(null);
    if (divisionMeaning === 'partitive') {
      setTrayCounts(Array(divisor).fill(exactQuotient));
    } else {
      setBagCounts(Array(exactQuotient).fill(divisor));
    }
  };

  // Stage 2: Quotient Trial & Multiplication Balance
  const [trialDividend, setTrialDividend] = useState(45);
  const [trialDivisor, setTrialDivisor] = useState(6);
  const [guessedQ, setGuessedQ] = useState(5);

  const trialProduct = trialDivisor * guessedQ;
  const trialDiff = trialDividend - trialProduct;
  const trialStatus: 'too_high' | 'too_low' | 'exact' =
    trialProduct > trialDividend
      ? 'too_high'
      : trialDiff >= trialDivisor
        ? 'too_low'
        : 'exact';

  // Stage 3: Concept Checkpoint Quiz
  const [cpIndex, setCpIndex] = useState(0);
  const [cpSelected, setCpSelected] = useState<number | null>(null);
  const [cpScores, setCpScores] = useState<Record<string, boolean>>({});

  const currentCp = CONCEPT_CHECKPOINTS[cpIndex];
  const cpAnsweredCount = Object.keys(cpScores).length;
  const cpCorrectCount = Object.values(cpScores).filter(Boolean).length;

  // Apply guided focus target when navigated here from a wrong-answer animation modal
  useEffect(() => {
    if (!focusTarget) return;
    setStage(focusTarget.stage);

    if (
      focusTarget.stage === 'sharing' &&
      focusTarget.dividend !== undefined &&
      focusTarget.divisor !== undefined
    ) {
      const clampedTotal = Math.max(6, Math.min(28, focusTarget.dividend));
      const clampedDiv = Math.max(2, Math.min(8, focusTarget.divisor));
      setDivisionMeaning('partitive');
      setTotalItems(clampedTotal);
      setDivisor(clampedDiv);
      setTrayCounts(Array(clampedDiv).fill(0));
      setBagCounts([0]);
      setPickedBasketToken(null);
      setDragState(null);
    } else if (
      focusTarget.stage === 'inverse' &&
      focusTarget.dividend !== undefined &&
      focusTarget.divisor !== undefined
    ) {
      const clampedDiv = Math.max(3, Math.min(9, focusTarget.divisor));
      const clampedDivd = Math.max(
        15,
        Math.min(Math.min(80, clampedDiv * 9 + clampedDiv - 1), focusTarget.dividend)
      );
      setTrialDivisor(clampedDiv);
      setTrialDividend(clampedDivd);
      setGuessedQ(Math.max(1, Math.min(9, Math.floor(clampedDivd / clampedDiv) - 1)));
    } else if (focusTarget.stage === 'checkpoint' && focusTarget.checkpointId) {
      const idx = CONCEPT_CHECKPOINTS.findIndex(
        (c) => c.id === focusTarget.checkpointId
      );
      if (idx >= 0) {
        setCpIndex(idx);
        setCpSelected(null);
      }
    }
  }, [focusTarget]);

  const itemUnit = ITEM_META[itemType].unit;
  const itemLabel = ITEM_META[itemType].label;

  return (
    <div className="space-y-5">
      {/* Guided Concept Focus Banner (shown when arriving from a wrong-answer modal) */}
      {focusTarget && (
        <div className="p-4 rounded-2xl bg-[#FFF4D6] border-2 border-[#3E3228] shadow-[2.5px_2.5px_0px_#3E3228] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Compass className="w-5 h-5 text-[#2589D8] shrink-0" />
            <div className="text-xs sm:text-sm font-bold text-[#2D231B]">
              <span className="text-[#9A5B00]">錯題觀念加強：</span>
              <span>{focusTarget.reasonLabel}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClearFocusTarget?.();
                onStartPractice();
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-xl sketch-btn-primary text-xs font-bold whitespace-nowrap"
            >
              練熟了，回題目練習
            </button>
            <button
              type="button"
              onClick={() => onClearFocusTarget?.()}
              aria-label="關閉引導提示"
              className="min-w-[38px] min-h-[38px] rounded-xl bg-white border-2 border-[#D9CBB8] flex items-center justify-center text-[#6B5B4E]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      {/* Mascot Header Banner */}
      <div className="sketch-card p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4">
          <MascotImage variant="tutor" size="sm" className="sm:w-20 sm:h-20" />
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-[#2589D8]">
              互動觀念實驗室 · 國小三年級除法
            </p>
            <h1 className="text-lg sm:text-2xl font-black text-[#2D231B] tracking-tight">
              動手拖一拖、分一分，除法超好記！
            </h1>
            <p className="text-xs sm:text-sm text-[#6B5B4E] leading-relaxed">
              用手指把籃子裡的{itemLabel}直接拖到小盤子，或點選移動，親手感受平分與餘數。
            </p>
          </div>
        </div>

        {/* Stage Switcher Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F4EAD8] border-2 border-[#3E3228] rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setStage('sharing')}
            className={`min-h-[42px] px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${
              stage === 'sharing'
                ? 'bg-white text-[#2D231B] border-2 border-[#3E3228] shadow-[1.5px_1.5px_0px_#3E3228]'
                : 'text-[#6B5B4E] border-2 border-transparent hover:text-[#2D231B]'
            }`}
          >
            1. 手動平分
          </button>
          <button
            type="button"
            onClick={() => setStage('inverse')}
            className={`min-h-[42px] px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${
              stage === 'inverse'
                ? 'bg-white text-[#2D231B] border-2 border-[#3E3228] shadow-[1.5px_1.5px_0px_#3E3228]'
                : 'text-[#6B5B4E] border-2 border-transparent hover:text-[#2D231B]'
            }`}
          >
            2. 試商天平
          </button>
          <button
            type="button"
            onClick={() => setStage('checkpoint')}
            className={`min-h-[42px] px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${
              stage === 'checkpoint'
                ? 'bg-white text-[#2D231B] border-2 border-[#3E3228] shadow-[1.5px_1.5px_0px_#3E3228]'
                : 'text-[#6B5B4E] border-2 border-transparent hover:text-[#2D231B]'
            }`}
          >
            3. 觀念測驗
          </button>
        </div>
      </div>

      {/* ==================== STAGE 1: COMPACT PLATES + DIRECT DRAG/TAP SHARING ==================== */}
      {stage === 'sharing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Interactive Visual Stage (7 cols) */}
          <div className="lg:col-span-7 sketch-card p-4 sm:p-5 flex flex-col justify-between gap-4 select-none">
            {/* Compact Header + Live Equation */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-dashed border-[#E5D8C3]">
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-black text-[#2D231B]">
                  {divisionMeaning === 'partitive'
                    ? `${totalItems} ${itemUnit}${itemLabel} 平分到 ${divisor} 個小盤子`
                    : `${totalItems} ${itemUnit}${itemLabel}，每 ${divisor} ${itemUnit}裝滿 1 袋`}
                </h2>
                <p className="text-[11px] sm:text-xs font-bold text-[#2589D8] inline-flex items-center gap-1 mt-0.5">
                  <Hand className="w-3.5 h-3.5 shrink-0" />
                  {pickedBasketToken !== null
                    ? `已拿起 1 ${itemUnit}${itemLabel}！請點選上方任一個${divisionMeaning === 'partitive' ? '小盤子' : '袋子'}放下`
                    : `按住下方${itemLabel}「拖進盤子」，或「點${itemLabel}再點盤子」手動分！`}
                </p>
              </div>
              <div className="text-lg sm:text-xl font-black text-[#2D231B] math-num bg-[#FFF4D6] border-2 border-[#3E3228] rounded-xl px-3 py-1 shrink-0">
                {totalItems} ÷ {divisor}
                {isFinishedSharing && (
                  <span className="text-[#1F9D63]">
                    {' '}
                    = {exactQuotient}
                    {exactRemainder > 0 ? `⋯${exactRemainder}` : ''}
                  </span>
                )}
              </div>
            </div>

            {/* Uneven or Partial Bag Gentle Prompt */}
            {divisionMeaning === 'partitive' && !isEvenlyDistributed && (
              <div className="px-3 py-2 rounded-xl bg-[#FFF3D6] border-2 border-[#D9820B] text-xs font-bold text-[#7D4B00] flex items-center justify-between gap-2">
                <span>每個盤子要一樣多才公平喔！（也可把盤子裡的{itemLabel}拖回籃子或換盤）</span>
                <button
                  type="button"
                  onClick={() => {
                    const need = trayCounts.reduce(
                      (acc, c) => acc + (maxTrayCount - c),
                      0
                    );
                    if (need <= remainingCount) {
                      setTrayCounts(Array(divisor).fill(maxTrayCount));
                    } else {
                      setTrayCounts(Array(divisor).fill(minTrayCount));
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border-2 border-[#3E3228] text-[#2D231B] shrink-0 whitespace-nowrap"
                >
                  幫我拉平
                </button>
              </div>
            )}

            {divisionMeaning === 'quotitive' && hasPartialBag && remainingCount === 0 && (
              <div className="px-3 py-2 rounded-xl bg-[#FFF3D6] border-2 border-[#D9820B] text-xs font-bold text-[#7D4B00]">
                最後一袋還沒裝滿 {divisor} {itemUnit}喔！點裡面的{itemLabel}移回餘數盤吧。
              </div>
            )}

            {/* COMPACT PLATES / BAGS GRID (Fits 4 across cleanly on phones & tablets!) */}
            <div>
              {divisionMeaning === 'partitive' ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {trayCounts.map((count, trayIdx) => {
                    const isHoverTarget =
                      dragState?.isDragging && dragState.hoverTarget === trayIdx;
                    const needsCatchUp = !isEvenlyDistributed && count < maxTrayCount;
                    const isReadyForPick =
                      pickedBasketToken !== null && remainingCount > 0;

                    return (
                      <div
                        key={trayIdx}
                        ref={(el) => {
                          dropZoneRefs.current[`slot-${trayIdx}`] = el;
                        }}
                        onClick={() => {
                          if (remainingCount > 0) {
                            moveBasketToSlot(trayIdx);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if ((e.key === 'Enter' || e.key === ' ') && remainingCount > 0) {
                            e.preventDefault();
                            moveBasketToSlot(trayIdx);
                          }
                        }}
                        aria-label={`盤子 ${trayIdx + 1}，目前有 ${count} ${itemUnit}`}
                        className={`relative p-2 rounded-2xl border-2 min-h-[78px] flex flex-col justify-between transition-all cursor-pointer ${
                          isHoverTarget
                            ? 'bg-[#DFF0FF] border-[#2589D8] scale-[1.04] shadow-[0_0_0_3px_rgba(37,137,216,0.25)]'
                            : isReadyForPick
                              ? 'bg-[#F0F8FF] border-dashed border-[#2589D8] hover:bg-[#DFF0FF]'
                              : needsCatchUp
                                ? 'bg-[#FFF9E6] border-[#D9820B]'
                                : 'bg-[#FFFDF8] border-[#3E3228] shadow-[2px_2px_0px_#3E3228] hover:bg-[#FFF9EB]'
                        }`}
                      >
                        {/* Compact Plate Header */}
                        <div className="flex items-center justify-between text-[11px] font-bold leading-none mb-1.5">
                          <span className="text-[#7D6B5D]">盤 {trayIdx + 1}</span>
                          <span className="math-num font-black text-[#2589D8]">
                            {count}
                          </span>
                        </div>

                        {/* Inner Plate Surface with Draggable Tokens */}
                        <div className="flex-1 rounded-xl border border-dashed border-[#E2D5C1] bg-white/80 p-1.5 flex flex-wrap items-center justify-center gap-0.5 min-h-[42px]">
                          {count === 0 ? (
                            <span className="text-[10px] font-bold text-[#B3A28E]">
                              {isHoverTarget ? '放進來！' : '拖到這'}
                            </span>
                          ) : (
                            Array.from({ length: count }).map((_, tIdx) => (
                              <button
                                key={tIdx}
                                type="button"
                                onPointerDown={(e) =>
                                  handleTokenPointerDown(
                                    e,
                                    { plateIdx: trayIdx },
                                    tIdx
                                  )
                                }
                                onPointerMove={handleTokenPointerMove}
                                onPointerUp={handleTokenPointerUp}
                                onPointerCancel={() => setDragState(null)}
                                onClick={(e) => e.stopPropagation()}
                                title="拖曳移動或點一下收回籃子"
                                className="p-0.5 rounded-full hover:bg-[#FDECE8] touch-none cursor-grab active:cursor-grabbing"
                              >
                                <HandDrawnToken type={itemType} size="sm" />
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {bagCounts.map((count, bagIdx) => {
                    const isFull = count >= divisor;
                    const isHoverTarget =
                      dragState?.isDragging &&
                      dragState.hoverTarget === bagIdx &&
                      !isFull;
                    const isReadyForPick =
                      pickedBasketToken !== null && !isFull && remainingCount > 0;

                    return (
                      <div
                        key={bagIdx}
                        ref={(el) => {
                          dropZoneRefs.current[`slot-${bagIdx}`] = el;
                        }}
                        onClick={() => {
                          if (!isFull && remainingCount > 0) {
                            moveBasketToSlot(bagIdx);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if ((e.key === 'Enter' || e.key === ' ') && !isFull && remainingCount > 0) {
                            e.preventDefault();
                            moveBasketToSlot(bagIdx);
                          }
                        }}
                        aria-label={`第 ${bagIdx + 1} 袋，目前 ${count}/${divisor} ${itemUnit}`}
                        className={`relative p-2 rounded-2xl border-2 min-h-[78px] flex flex-col justify-between transition-all ${
                          isFull
                            ? 'bg-[#E9F9F0] border-[#1F9D63]'
                            : isHoverTarget
                              ? 'bg-[#DFF0FF] border-[#2589D8] scale-[1.04] shadow-[0_0_0_3px_rgba(37,137,216,0.25)]'
                              : isReadyForPick
                                ? 'bg-[#F0F8FF] border-dashed border-[#2589D8] cursor-pointer'
                                : 'bg-[#FFFDF8] border-dashed border-[#8E7B68] cursor-pointer hover:border-[#2589D8]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold leading-none mb-1.5">
                          <span className="text-[#6B5B4E]">袋 {bagIdx + 1}</span>
                          <span
                            className={`math-num font-black ${
                              isFull ? 'text-[#177A4C]' : 'text-[#2589D8]'
                            }`}
                          >
                            {count}/{divisor}
                          </span>
                        </div>

                        <div className="flex-1 rounded-xl bg-white/80 p-1.5 flex flex-wrap items-center justify-center gap-0.5 min-h-[42px]">
                          {count === 0 ? (
                            <span className="text-[10px] font-bold text-[#A89680]">
                              裝滿 {divisor} {itemUnit}
                            </span>
                          ) : (
                            Array.from({ length: count }).map((_, tIdx) => (
                              <button
                                key={tIdx}
                                type="button"
                                onPointerDown={(e) =>
                                  handleTokenPointerDown(
                                    e,
                                    { plateIdx: bagIdx },
                                    tIdx
                                  )
                                }
                                onPointerMove={handleTokenPointerMove}
                                onPointerUp={handleTokenPointerUp}
                                onPointerCancel={() => setDragState(null)}
                                onClick={(e) => e.stopPropagation()}
                                title="拖曳或點一下移回籃子"
                                className="p-0.5 rounded-full hover:bg-[#FDECE8] touch-none cursor-grab active:cursor-grabbing"
                              >
                                <HandDrawnToken type={itemType} size="sm" />
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* DRAGGABLE BASKET / REMAINDER TRAY (Placed right under compact plates for effortless thumb dragging!) */}
            <div
              ref={(el) => {
                dropZoneRefs.current['basket'] = el;
              }}
              className={`p-3.5 rounded-2xl border-2 transition-colors ${
                dragState?.isDragging && dragState.hoverTarget === 'basket'
                  ? 'bg-[#E9F4FF] border-[#2589D8]'
                  : !isFinishedSharing
                    ? 'bg-[#FFF9EB] border-[#3E3228]'
                    : remainingCount === 0
                      ? 'bg-[#E9F9F0] border-[#1F9D63]'
                      : 'bg-[#FFF4D6] border-[#D9820B]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  {!isFinishedSharing ? (
                    <span className="text-[#2D231B]">
                      手繪點心籃（按住拖進盤子，或點 1 顆再點盤子）
                    </span>
                  ) : remainingCount === 0 ? (
                    <span className="inline-flex items-center gap-1 text-[#177A4C]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      全部分完了！剛好整除（餘數 = 0）
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#9A5B00]">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-[#D9820B]" />
                      餘數盤：剩 {remainingCount} {itemUnit}（&lt; {divisor}，不能再分了！）
                    </span>
                  )}
                </div>
                <span className="text-xs font-black math-num text-[#2D231B]">
                  剩 {remainingCount} {itemUnit}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 min-h-[44px] items-center">
                {Array.from({ length: remainingCount }).map((_, idx) => {
                  const isPicked = pickedBasketToken === idx;
                  const isBeingDragged =
                    dragState?.isDragging &&
                    dragState.source === 'basket' &&
                    dragState.tokenIndex === idx;

                  return (
                    <button
                      key={idx}
                      type="button"
                      onPointerDown={(e) =>
                        handleTokenPointerDown(e, 'basket', idx)
                      }
                      onPointerMove={handleTokenPointerMove}
                      onPointerUp={handleTokenPointerUp}
                      onPointerCancel={() => setDragState(null)}
                      aria-label={`第 ${idx + 1} ${itemUnit}${itemLabel}，可拖曳或點選移動到盤子`}
                      className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center touch-none cursor-grab active:cursor-grabbing transition-all ${
                        isBeingDragged
                          ? 'opacity-25 border-dashed border-[#3E3228] bg-white'
                          : isPicked
                            ? 'bg-[#FFE49E] border-[#2589D8] -translate-y-1 shadow-[0_3px_0_#2589D8] scale-105'
                            : 'bg-white border-[#D9CBB8] hover:border-[#3E3228] hover:-translate-y-0.5 shadow-[1.5px_1.5px_0px_#D9CBB8]'
                      }`}
                    >
                      <HandDrawnToken type={itemType} size="md" />
                    </button>
                  );
                })}
                {remainingCount === 0 && (
                  <span className="text-xs font-bold text-[#177A4C]">
                    籃子空空的，分得剛剛好！（點盤子裡的{itemLabel}可以放回籃子）
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right Control Deck (5 cols) */}
          <div className="lg:col-span-5 sketch-card p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              {/* Item & Mode Selectors */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#6B5B4E] shrink-0">
                    手繪物品
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(['apple', 'cookie', 'star'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setItemType(t)}
                        className={`min-h-[40px] px-2.5 rounded-xl border-2 text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                          itemType === t
                            ? 'bg-[#FFF3D6] border-[#3E3228] text-[#2D231B] shadow-[1.5px_1.5px_0px_#3E3228]'
                            : 'bg-white border-[#DDD0BC] text-[#6B5B4E]'
                        }`}
                      >
                        <HandDrawnToken type={t} size="sm" />
                        {ITEM_META[t].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F4EAD8] border-2 border-[#3E3228] rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setDivisionMeaning('partitive');
                      resetDistribution(divisor);
                    }}
                    className={`min-h-[42px] px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                      divisionMeaning === 'partitive'
                        ? 'bg-white text-[#2D231B] border-2 border-[#3E3228]'
                        : 'text-[#6B5B4E] border-2 border-transparent'
                    }`}
                  >
                    平分（等分除）
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDivisionMeaning('quotitive');
                      resetDistribution(divisor);
                    }}
                    className={`min-h-[42px] px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                      divisionMeaning === 'quotitive'
                        ? 'bg-white text-[#2D231B] border-2 border-[#3E3228]'
                        : 'text-[#6B5B4E] border-2 border-transparent'
                    }`}
                  >
                    分裝（包含除）
                  </button>
                </div>
              </div>

              {/* Touch-Friendly Steppers + Sliders */}
              <div className="space-y-3.5">
                <div>
                  <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                    <label
                      htmlFor="slider-dividend"
                      className="font-bold text-[#2D231B]"
                    >
                      被除數（總數量）
                    </label>
                    <span className="math-num font-black text-base text-[#2589D8]">
                      {totalItems} {itemUnit}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="減少被除數"
                      onClick={() => handleParamChange(totalItems - 1, divisor)}
                      className="w-11 h-11 rounded-xl sketch-btn-secondary flex items-center justify-center shrink-0"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      id="slider-dividend"
                      type="range"
                      min={6}
                      max={28}
                      value={totalItems}
                      onChange={(e) =>
                        handleParamChange(Number(e.target.value), divisor)
                      }
                      className="flex-1 sketch-slider"
                    />
                    <button
                      type="button"
                      aria-label="增加被除數"
                      onClick={() => handleParamChange(totalItems + 1, divisor)}
                      className="w-11 h-11 rounded-xl sketch-btn-secondary flex items-center justify-center shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                    <label
                      htmlFor="slider-divisor"
                      className="font-bold text-[#2D231B]"
                    >
                      {divisionMeaning === 'partitive'
                        ? '除數（幾個小盤子）'
                        : '除數（每袋裝幾個）'}
                    </label>
                    <span className="math-num font-black text-base text-[#2589D8]">
                      {divisor} {divisionMeaning === 'partitive' ? '盤' : itemUnit}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="減少除數"
                      onClick={() => handleParamChange(totalItems, divisor - 1)}
                      className="w-11 h-11 rounded-xl sketch-btn-secondary flex items-center justify-center shrink-0"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      id="slider-divisor"
                      type="range"
                      min={2}
                      max={8}
                      value={divisor}
                      onChange={(e) =>
                        handleParamChange(totalItems, Number(e.target.value))
                      }
                      className="flex-1 sketch-slider"
                    />
                    <button
                      type="button"
                      aria-label="增加除數"
                      onClick={() => handleParamChange(totalItems, divisor + 1)}
                      className="w-11 h-11 rounded-xl sketch-btn-secondary flex items-center justify-center shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Helper Auto-Deal & Reset Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDealOneRound}
                  disabled={remainingCount < divisor}
                  className="px-3 py-2.5 rounded-xl sketch-btn-primary text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {divisionMeaning === 'partitive'
                    ? `每盤各放 1 ${itemUnit}`
                    : `快速裝滿 1 袋`}
                </button>
                <button
                  type="button"
                  onClick={handleDealAll}
                  disabled={isFinishedSharing}
                  className="px-3 py-2.5 rounded-xl sketch-btn-warm text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  示範一次分完
                </button>
              </div>
              <button
                type="button"
                onClick={() => resetDistribution(divisor)}
                className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-[#6B5B4E] bg-white border-2 border-[#D9CBB8] rounded-xl hover:border-[#3E3228] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                全部收回籃子重新分
              </button>
            </div>

            {/* Live Math Notebook Record */}
            <div className="p-3.5 bg-[#FFF9EB] border-2 border-[#DDD0BC] rounded-2xl space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#6B5B4E] font-bold">目前進度</span>
                <span className="math-num font-black text-[#2D231B]">
                  {divisionMeaning === 'partitive'
                    ? `已分 ${totalPlacedPartitive} / ${totalItems} ${itemUnit}`
                    : `已裝滿 ${fullBagsCount} 袋（共 ${totalPlacedQuotitive} ${itemUnit}）`}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B5B4E] font-bold">餘數檢核</span>
                <span
                  className={`font-black ${
                    isFinishedSharing ? 'text-[#177A4C]' : 'text-[#9A5B00]'
                  }`}
                >
                  {isFinishedSharing
                    ? `${remainingCount} < ${divisor}（分對了！）`
                    : `籃子還有 ${remainingCount} ${itemUnit}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Hand-Drawn Ghost Token While Finger/Mouse Dragging */}
      {dragState?.isDragging && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2"
          style={{ left: dragState.x, top: dragState.y }}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#FFFDF8] border-2 border-[#2589D8] shadow-[0_8px_16px_rgba(45,35,27,0.22)] flex items-center justify-center scale-110">
            <HandDrawnToken type={itemType} size="lg" />
          </div>
        </div>
      )}

      {/* ==================== STAGE 2: MULTIPLICATION-DIVISION BALANCE ==================== */}
      {stage === 'inverse' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 sketch-card p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b-2 border-dashed border-[#E5D8C3]">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#2D231B]">
                    用九九乘法找最剛好的「商」
                  </h2>
                  <p className="text-xs text-[#6B5B4E] mt-0.5">
                    點選下方的乘法積木塊，看看哪一個商最接近又不會超過！
                  </p>
                </div>
                <span className="text-2xl font-black text-[#2D231B] math-num bg-[#FFF4D6] border-2 border-[#3E3228] rounded-xl px-3.5 py-1">
                  {trialDividend} ÷ {trialDivisor} = ?
                </span>
              </div>

              {/* Hand-drawn Comparison Bars */}
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span className="text-[#6B5B4E]">目標被除數</span>
                    <span className="math-num text-sm text-[#2D231B]">
                      {trialDividend}
                    </span>
                  </div>
                  <div className="h-10 bg-[#F4EAD8] rounded-xl overflow-hidden border-2 border-[#3E3228]">
                    <div
                      className="h-full bg-[#3E3228] flex items-center justify-end pr-3 text-sm font-bold text-white math-num transition-all duration-200"
                      style={{
                        width: `${Math.min(
                          100,
                          (trialDividend /
                            Math.max(trialDividend, trialProduct, 1)) *
                            100
                        )}%`,
                      }}
                    >
                      {trialDividend}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span className="text-[#6B5B4E]">
                      你的試商乘積（{trialDivisor} × {guessedQ}）
                    </span>
                    <span
                      className={`math-num text-sm font-black ${
                        trialStatus === 'exact'
                          ? 'text-[#177A4C]'
                          : trialStatus === 'too_high'
                            ? 'text-[#C63B2F]'
                            : 'text-[#9A5B00]'
                      }`}
                    >
                      {trialProduct}
                    </span>
                  </div>
                  <div className="h-10 bg-[#F4EAD8] rounded-xl overflow-hidden border-2 border-[#3E3228] flex">
                    <div
                      className={`h-full flex items-center justify-end pr-3 text-sm font-bold text-white math-num transition-all duration-200 ${
                        trialStatus === 'exact'
                          ? 'bg-[#1F9D63]'
                          : trialStatus === 'too_high'
                            ? 'bg-[#D94E41]'
                            : 'bg-[#2589D8]'
                      }`}
                      style={{
                        width: `${Math.min(
                          100,
                          (trialProduct /
                            Math.max(trialDividend, trialProduct, 1)) *
                            100
                        )}%`,
                      }}
                    >
                      {trialProduct}
                    </div>
                    {trialDiff > 0 && (
                      <div
                        className="h-full flex items-center justify-center text-xs font-black math-num bg-[#FFE49E] text-[#2D231B] border-l-2 border-dashed border-[#3E3228]"
                        style={{
                          width: `${
                            (trialDiff /
                              Math.max(trialDividend, trialProduct, 1)) *
                            100
                          }%`,
                        }}
                      >
                        餘 {trialDiff}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Mascot Dual-Coded Feedback */}
              <div
                className={`p-4 rounded-2xl border-2 flex items-center gap-3.5 ${
                  trialStatus === 'exact'
                    ? 'bg-[#E9F9F0] border-[#1F9D63]'
                    : trialStatus === 'too_high'
                      ? 'bg-[#FDECE8] border-[#D94E41]'
                      : 'bg-[#FFF4D6] border-[#D9820B]'
                }`}
              >
                <MascotImage
                  variant={trialStatus === 'exact' ? 'celebrate' : 'owl'}
                  size="sm"
                />
                <div className="space-y-1 flex-1 min-w-0">
                  {trialStatus === 'exact' && (
                    <>
                      <p className="text-sm font-black text-[#177A4C] inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        剛剛好！找到最棒的商了！
                      </p>
                      <p className="text-xs text-[#2D231B] leading-relaxed">
                        驗算：
                        <span className="math-num font-bold">
                          {trialDivisor} × {guessedQ} + {trialDiff} ={' '}
                          {trialDividend}
                        </span>
                        ，而且餘數{' '}
                        <span className="math-num font-bold">
                          {trialDiff} &lt; {trialDivisor}
                        </span>
                        。
                      </p>
                    </>
                  )}
                  {trialStatus === 'too_high' && (
                    <>
                      <p className="text-sm font-black text-[#B63A2E] inline-flex items-center gap-1.5">
                        <XCircle className="w-4 h-4 shrink-0" />
                        太大了！超過被除數 {trialProduct - trialDividend}
                      </p>
                      <p className="text-xs text-[#2D231B] leading-relaxed">
                        <span className="math-num font-bold">
                          {trialDivisor} × {guessedQ} = {trialProduct}
                        </span>{' '}
                        比 {trialDividend} 還大，沒辦法減，把商調小一點吧！
                      </p>
                    </>
                  )}
                  {trialStatus === 'too_low' && (
                    <>
                      <p className="text-sm font-black text-[#9A5B00] inline-flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        商太小了！餘數 {trialDiff} 還夠再分！
                      </p>
                      <p className="text-xs text-[#2D231B] leading-relaxed">
                        因為{' '}
                        <span className="math-num font-bold">
                          {trialDiff} ≥ {trialDivisor}
                        </span>
                        ，代表還可以多加至少 1 份，試著把商調大吧！
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Big Touch Multiplication Tiles */}
            <div className="pt-3 border-t-2 border-dashed border-[#E5D8C3]">
              <p className="text-xs font-bold text-[#6B5B4E] mb-2.5">
                輕點 {trialDivisor} 的乘法口訣積木直接試商：
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((q) => {
                  const prod = trialDivisor * q;
                  const isActive = q === guessedQ;
                  return (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setGuessedQ(q)}
                      className={`min-h-[54px] py-2 px-1 rounded-xl border-2 text-center transition-all active:translate-y-[1px] ${
                        isActive
                          ? 'bg-[#2589D8] border-[#2D231B] text-white shadow-[2px_2px_0px_#2D231B]'
                          : 'bg-white border-[#3E3228] text-[#2D231B] hover:bg-[#FFF4D6]'
                      }`}
                    >
                      <div className="text-[11px] opacity-85 math-num font-bold">
                        ×{q}
                      </div>
                      <div className="text-base font-black math-num">{prod}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Controls (5 cols) */}
          <div className="lg:col-span-5 sketch-card p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[#2D231B]">
                調整數字練習不同題目
              </h3>

              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <label
                    htmlFor="trial-dividend"
                    className="font-bold text-[#2D231B]"
                  >
                    被除數
                  </label>
                  <span className="math-num font-black text-lg text-[#2589D8]">
                    {trialDividend}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="減少被除數"
                    onClick={() => setTrialDividend((v) => Math.max(15, v - 1))}
                    className="w-11 h-11 rounded-xl sketch-btn-secondary flex items-center justify-center shrink-0"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="trial-dividend"
                    type="range"
                    min={15}
                    max={80}
                    value={trialDividend}
                    onChange={(e) => {
                      const nextD = Number(e.target.value);
                      setTrialDividend(nextD);
                      if (nextD >= trialDivisor * 10) {
                        setTrialDivisor(
                          Math.min(9, Math.ceil((nextD + 1) / 10))
                        );
                      }
                    }}
                    className="flex-1 sketch-slider"
                  />
                  <button
                    type="button"
                    aria-label="增加被除數"
                    onClick={() => {
                      const nextD = Math.min(80, trialDividend + 1);
                      setTrialDividend(nextD);
                      if (nextD >= trialDivisor * 10) {
                        setTrialDivisor(
                          Math.min(9, Math.ceil((nextD + 1) / 10))
                        );
                      }
                    }}
                    className="w-11 h-11 rounded-xl sketch-btn-secondary flex items-center justify-center shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <label
                    htmlFor="trial-divisor"
                    className="font-bold text-[#2D231B]"
                  >
                    除數
                  </label>
                  <span className="math-num font-black text-lg text-[#2589D8]">
                    {trialDivisor}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="減少除數"
                    onClick={() => {
                      const nextDiv = Math.max(3, trialDivisor - 1);
                      setTrialDivisor(nextDiv);
                      if (trialDividend >= nextDiv * 10) {
                        setTrialDividend(nextDiv * 9 + nextDiv - 1);
                      }
                    }}
                    className="w-11 h-11 rounded-xl sketch-btn-secondary flex items-center justify-center shrink-0"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="trial-divisor"
                    type="range"
                    min={3}
                    max={9}
                    value={trialDivisor}
                    onChange={(e) => {
                      const nextDiv = Number(e.target.value);
                      setTrialDivisor(nextDiv);
                      if (trialDividend >= nextDiv * 10) {
                        setTrialDividend(nextDiv * 9 + nextDiv - 1);
                      }
                    }}
                    className="flex-1 sketch-slider"
                  />
                  <button
                    type="button"
                    aria-label="增加除數"
                    onClick={() => setTrialDivisor((v) => Math.min(9, v + 1))}
                    className="w-11 h-11 rounded-xl sketch-btn-secondary flex items-center justify-center shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#FFF9EB] border-2 border-[#DDD0BC] rounded-2xl space-y-2">
              <p className="text-xs font-black text-[#2D231B]">
                小熊老師的試商口訣
              </p>
              <ol className="text-xs text-[#6B5B4E] space-y-1.5 list-decimal list-inside leading-relaxed">
                <li>先想「除數」的九九乘法，找最接近又不超過的數。</li>
                <li>乘積超過被除數 → 商減 1。</li>
                <li>相減後的餘數大於等於除數 → 商加 1。</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STAGE 3: CONCEPT CHECKPOINT QUIZ ==================== */}
      {stage === 'checkpoint' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 sketch-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#6B5B4E] pb-3.5 border-b-2 border-dashed border-[#E5D8C3]">
              <span>
                第 {cpIndex + 1} / {CONCEPT_CHECKPOINTS.length} 題 ·{' '}
                {currentCp.topic}
              </span>
              <span className="math-num text-[#2D231B]">
                已答 {cpAnsweredCount} 題 · 答對 {cpCorrectCount} 題
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-black text-[#2D231B] leading-snug">
              {currentCp.question}
            </h2>

            <div className="space-y-3">
              {currentCp.options.map((opt, idx) => {
                const isSelected = cpSelected === idx;
                const isCorrect = idx === currentCp.correctIndex;
                const hasAnswered = cpSelected !== null;

                let btnClass =
                  'bg-white border-[#3E3228] text-[#2D231B] shadow-[2px_2px_0px_#3E3228] hover:bg-[#FFF9EB] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none';
                if (hasAnswered) {
                  if (isCorrect) {
                    btnClass =
                      'bg-[#E9F9F0] border-[#1F9D63] text-[#115938] font-bold shadow-none';
                  } else if (isSelected && !isCorrect) {
                    btnClass =
                      'bg-[#FDECE8] border-[#D94E41] text-[#9A2E23] shadow-none';
                  } else {
                    btnClass =
                      'bg-[#FAF5EC] border-[#DDD0BC] text-[#9A8978] shadow-none';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => {
                      setCpSelected(idx);
                      setCpScores((prev) => ({
                        ...prev,
                        [currentCp.id]: idx === currentCp.correctIndex,
                      }));
                    }}
                    className={`w-full min-h-[54px] text-left px-4 py-3.5 rounded-2xl border-2 text-sm sm:text-[15px] transition-all flex items-center justify-between gap-3 ${btnClass}`}
                  >
                    <span>
                      <span className="math-num font-black mr-2.5">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </span>
                    {hasAnswered && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-[#1F9D63] shrink-0" />
                    )}
                    {hasAnswered && isSelected && !isCorrect && (
                      <XCircle className="w-5 h-5 text-[#D94E41] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {cpSelected !== null && (
              <div
                className={`p-4 rounded-2xl border-2 flex items-center gap-3.5 ${
                  cpSelected === currentCp.correctIndex
                    ? 'bg-[#E9F9F0] border-[#1F9D63]'
                    : 'bg-[#FFF4D6] border-[#D9820B]'
                }`}
              >
                <MascotImage
                  variant={
                    cpSelected === currentCp.correctIndex ? 'celebrate' : 'owl'
                  }
                  size="sm"
                />
                <div className="space-y-1">
                  <p
                    className={`text-sm font-black ${
                      cpSelected === currentCp.correctIndex
                        ? 'text-[#177A4C]'
                        : 'text-[#9A5B00]'
                    }`}
                  >
                    {cpSelected === currentCp.correctIndex
                      ? '觀念滿分！答對了！'
                      : '差一點點，一起看看為什麼：'}
                  </p>
                  <p className="text-xs sm:text-sm text-[#2D231B] leading-relaxed">
                    {currentCp.explanation}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-2 border-t-2 border-dashed border-[#E5D8C3]">
              <button
                type="button"
                onClick={() => {
                  setCpIndex((prev) => Math.max(0, prev - 1));
                  setCpSelected(null);
                }}
                disabled={cpIndex === 0}
                className="px-4 py-2.5 rounded-xl sketch-btn-secondary text-xs sm:text-sm font-bold disabled:opacity-40 whitespace-nowrap"
              >
                上一題
              </button>

              {cpIndex < CONCEPT_CHECKPOINTS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setCpIndex((prev) => prev + 1);
                    setCpSelected(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl sketch-btn-primary text-xs sm:text-sm font-bold whitespace-nowrap"
                >
                  下一題
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onStartPractice}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl sketch-btn-primary text-xs sm:text-sm font-bold whitespace-nowrap"
                >
                  開始題目練習
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Question Checklist */}
          <div className="lg:col-span-4 sketch-card p-5 space-y-3">
            <h3 className="text-sm font-black text-[#2D231B]">觀念闖關進度</h3>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              {CONCEPT_CHECKPOINTS.map((item, idx) => {
                const status = cpScores[item.id];
                const isActive = idx === cpIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCpIndex(idx);
                      setCpSelected(null);
                    }}
                    className={`min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl border-2 text-left text-xs font-bold transition-colors ${
                      isActive
                        ? 'bg-[#E9F4FF] border-[#2589D8] text-[#175B94]'
                        : 'bg-[#FFFDF8] border-[#E2D6C3] text-[#5C4D40] hover:border-[#3E3228]'
                    }`}
                  >
                    <span className="truncate">
                      {idx + 1}. {item.topic}
                    </span>
                    <span className="shrink-0 ml-2">
                      {status === true && (
                        <span className="text-[#1F9D63]">答對</span>
                      )}
                      {status === false && (
                        <span className="text-[#D94E41]">待複習</span>
                      )}
                      {status === undefined && (
                        <span className="text-[#A89680]">未答</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
