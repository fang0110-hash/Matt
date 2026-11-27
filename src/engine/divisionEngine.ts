import {
  AnswerMode,
  DifficultyLevel,
  DivisionQuestion,
  DivisionUnit,
  ErrorType,
  ErrorTypeMeta,
  GradingResult,
  LongDivisionStepRow,
  LongDivisionWalkthrough,
  SolutionStep,
  UnitMeta,
  UserAnswerInput,
} from '../types/math';

export const UNIT_METADATA: Record<DivisionUnit, UnitMeta> = {
  basic_exact: {
    id: 'basic_exact',
    label: '單元一：九九乘法整除',
    shortLabel: '表內整除',
    description: '運用乘法口訣找出剛好的商，建立乘除互逆觀念。',
    gradeNote: '三上基礎',
  },
  basic_remainder: {
    id: 'basic_remainder',
    label: '單元二：有餘數的除法',
    shortLabel: '表內有餘數',
    description: '分完後還有剩餘，練習檢查「餘數一定小於除數」。',
    gradeNote: '三上重點',
  },
  two_digit_vertical: {
    id: 'two_digit_vertical',
    label: '單元三：二位數除以一位數',
    shortLabel: '二位數直式',
    description: '從十位開始分，熟悉退位、個位拉下與商尾補 0 的直式步驟。',
    gradeNote: '三上進階',
  },
  three_digit_vertical: {
    id: 'three_digit_vertical',
    label: '單元四：三位數除以一位數',
    shortLabel: '三位數直式',
    description: '熟練百位、十位、個位逐位計算，攻克商中間補 0 與借位。',
    gradeNote: '三下核心',
  },
  word_problem: {
    id: 'word_problem',
    label: '單元五：生活應用與餘數判斷',
    shortLabel: '生活應用題',
    description: '區分「平分」與「分裝」，並正確判斷餘數要「加 1」或「捨去」。',
    gradeNote: '素養應用',
  },
};

export const UNIT_ORDER: DivisionUnit[] = [
  'basic_exact',
  'basic_remainder',
  'two_digit_vertical',
  'three_digit_vertical',
  'word_problem',
];

export const ERROR_TYPE_METADATA: Record<ErrorType, ErrorTypeMeta> = {
  remainder_ge_divisor: {
    id: 'remainder_ge_divisor',
    label: '餘數大於或等於除數',
    shortLabel: '餘數未小於除數',
    whyItHappens: '剩下的數量其實還夠再分至少 1 份，代表剛才估的「商」太小了。',
    remedyStrategy: '每次寫完餘數，立刻問自己：「餘數比除數小嗎？」如果沒有，就把商加 1 重新減一次。',
    checkRule: '餘數一定要小於除數（餘數 < 除數）',
  },
  quotient_off_by_one: {
    id: 'quotient_off_by_one',
    label: '試商偏大或偏小',
    shortLabel: '試商估計誤差',
    whyItHappens: '在找最接近被除數的乘法積時，少算或超過 1 倍，導致商差了 1。',
    remedyStrategy: '先背出最接近的兩句乘法口訣（例如 6×7=42 與 6×8=48），挑出「不超過又最接近」的那一個。',
    checkRule: '除數 × 商 要盡量接近被除數，但不能超過',
  },
  zero_placeholder_missed: {
    id: 'zero_placeholder_missed',
    label: '商的中間或個位漏補 0',
    shortLabel: '商漏補 0',
    whyItHappens: '把下一位拉下來後發現「不夠除」，忘記在商的對應位數寫 0 佔位，造成位數少一位。',
    remedyStrategy: '牢記口訣「拉下來不夠除，上面一定要補 0」，寫完後用「除數 × 商」估算位數對不對。',
    checkRule: '不夠除時，該位數的商一定要寫 0 佔位',
  },
  multiplication_fact_error: {
    id: 'multiplication_fact_error',
    label: '乘法口訣或減法計算錯誤',
    shortLabel: '乘減計算失誤',
    whyItHappens: '商的位數方向正確，但在計算「除數 × 商」或相減求餘數時不小心算錯。',
    remedyStrategy: '算完一定要做一次驗算：把「除數 × 商 + 餘數」算出來，看是否等於原本的被除數。',
    checkRule: '驗算檢查：除數 × 商 + 餘數 = 被除數',
  },
  remainder_omitted_or_extra: {
    id: 'remainder_omitted_or_extra',
    label: '漏寫餘數或誤填餘數',
    shortLabel: '餘數漏填／誤填',
    whyItHappens: '剛好整除時多寫了餘數，或是明明還有剩下卻忘了填寫餘數欄位。',
    remedyStrategy: '最後一步相減後，確認最底下剩下的數字：是 0 就是整除，不是 0 就一定要寫進餘數。',
    checkRule: '整除時餘數為 0，沒分完時餘數不可省略',
  },
  word_problem_remainder_logic: {
    id: 'word_problem_remainder_logic',
    label: '應用題餘數進一／去尾誤判',
    shortLabel: '餘數情境判斷',
    whyItHappens: '算式本身算對了，但忘記回到題目情境判斷剩下的東西「要不要多加 1 份」或「能不能算 1 份」。',
    remedyStrategy: '看到「至少需要幾輛車／幾艘船／幾個箱子」全部裝完，有餘數就要商 + 1；看到「最多買幾枝／裝滿幾盒」，餘數要捨去。',
    checkRule: '全部載完裝完 → 餘數要加 1；只算完整份數 → 餘數捨去',
  },
  place_value_alignment: {
    id: 'place_value_alignment',
    label: '直式位值對齊與退位錯誤',
    shortLabel: '直式位值退位',
    whyItHappens: '在二位數或三位數直式除法中，十位餘數忘記保留，或把商寫錯位數導致結果相差甚遠。',
    remedyStrategy: '一步只處理一個位數：先分百位、再把十位放下來合在一起分、最後把個位放下來，每步商對齊被除數上方。',
    checkRule: '餘數要和下一位放下的數字合併，商要對齊被除數的位數',
  },
};

export function createQuestion(
  partial: Omit<DivisionQuestion, 'quotient' | 'remainder' | 'expectedSingleAnswer'> & {
    expectedSingleAnswer?: number;
  }
): DivisionQuestion {
  const quotient = Math.floor(partial.dividend / partial.divisor);
  const remainder = partial.dividend % partial.divisor;
  let expectedSingleAnswer = partial.expectedSingleAnswer;

  if (partial.answerMode === 'word_ceiling' && expectedSingleAnswer === undefined) {
    expectedSingleAnswer = remainder > 0 ? quotient + 1 : quotient;
  } else if (partial.answerMode === 'word_floor' && expectedSingleAnswer === undefined) {
    expectedSingleAnswer = quotient;
  }

  return {
    ...partial,
    quotient,
    remainder,
    expectedSingleAnswer,
  };
}

/**
 * Formats a standard quotient/remainder pair for clean display
 */
export function formatDivisionAnswer(q: number, r: number): string {
  if (r === 0) return `${q}`;
  return `${q} ⋯ ${r}`;
}

/**
 * Grades student input and deterministically diagnoses the exact Grade 3 error type
 */
export function gradeAnswer(
  question: DivisionQuestion,
  input: UserAnswerInput
): GradingResult {
  const { dividend, divisor, quotient, remainder, answerMode, expectedSingleAnswer } = question;

  // Handle single-answer word problems (word_ceiling / word_floor)
  if (answerMode === 'word_ceiling' || answerMode === 'word_floor') {
    const expected = expectedSingleAnswer ?? (answerMode === 'word_ceiling' && remainder > 0 ? quotient + 1 : quotient);
    const parsed = parseInt((input.singleAnswer ?? '').trim(), 10);
    const unit = question.quotientUnit ?? '';
    const correctDisplay = `${expected}${unit ? ` ${unit}` : ''}`;
    const userDisplay = Number.isNaN(parsed) ? '未作答' : `${parsed}${unit ? ` ${unit}` : ''}`;

    if (parsed === expected) {
      return {
        isCorrect: true,
        diagnosisTitle: '答對了！',
        diagnosisDetail:
          answerMode === 'word_ceiling' && remainder > 0
            ? `太棒了！算出 ${quotient} ⋯ ${remainder} 後，正確判斷剩下的 ${remainder} ${question.remainderUnit ?? ''} 還需要再加 1 ${unit}。`
            : `太棒了！算出 ${quotient} ⋯ ${remainder} 後，正確判斷剩下的 ${remainder} ${question.remainderUnit ?? ''} 不夠再湊成 1 ${unit}。`,
        correctDisplay,
        userDisplay,
      };
    }

    // Diagnose word problem error
    if (answerMode === 'word_ceiling' && remainder > 0 && parsed === quotient) {
      return {
        isCorrect: false,
        errorType: 'word_problem_remainder_logic',
        diagnosisTitle: '差一步！忘記把餘數算進去了',
        diagnosisDetail: `${dividend} ÷ ${divisor} = ${quotient} ⋯ ${remainder}，但剩下的 ${remainder} ${question.remainderUnit ?? ''} 也需要安排，所以必須多加 1 ${unit}，答案是 ${expected} ${unit}。`,
        correctDisplay,
        userDisplay,
      };
    }

    if (answerMode === 'word_floor' && remainder > 0 && parsed === quotient + 1) {
      return {
        isCorrect: false,
        errorType: 'word_problem_remainder_logic',
        diagnosisTitle: '餘數不夠湊成完整的一份喔',
        diagnosisDetail: `${dividend} ÷ ${divisor} = ${quotient} ⋯ ${remainder}，剩下的 ${remainder} ${question.remainderUnit ?? ''} 不足以再湊滿 1 ${unit}，所以餘數要捨去，答案是 ${expected} ${unit}。`,
        correctDisplay,
        userDisplay,
      };
    }

    if (!Number.isNaN(parsed) && Math.abs(parsed - expected) === 1) {
      return {
        isCorrect: false,
        errorType: 'quotient_off_by_one',
        diagnosisTitle: '商的估計差了 1',
        diagnosisDetail: `再檢查看看 ${divisor} 的乘法：${divisor} × ${quotient} = ${divisor * quotient}，餘數是 ${remainder}。`,
        correctDisplay,
        userDisplay,
      };
    }

    // Check zero-placeholder omission in word problem
    const qStr = String(quotient);
    if (!Number.isNaN(parsed) && qStr.includes('0') && String(parsed) === qStr.replace(/0/g, '')) {
      return {
        isCorrect: false,
        errorType: 'zero_placeholder_missed',
        diagnosisTitle: '商裡面漏補了 0',
        diagnosisDetail: `直式計算不夠除的時候要在商補 0 佔位，正確的商是 ${quotient}，這題答案是 ${expected} ${unit}。`,
        correctDisplay,
        userDisplay,
      };
    }

    return {
      isCorrect: false,
      errorType: 'word_problem_remainder_logic',
      diagnosisTitle: '再檢查一下列式與餘數判斷',
      diagnosisDetail: `先算出 ${dividend} ÷ ${divisor} = ${quotient} ⋯ ${remainder}，再依題意決定要不要把餘數進位。`,
      correctDisplay,
      userDisplay,
    };
  }

  // Standard quotient & remainder grading
  const rawQ = input.quotient.trim();
  const rawR = input.remainder.trim();
  const userQ = parseInt(rawQ, 10);
  const userR = rawR === '' ? 0 : parseInt(rawR, 10);

  const correctDisplay =
    remainder === 0 ? `商 ${quotient}（整除）` : `商 ${quotient}，餘數 ${remainder}`;
  const userDisplay = Number.isNaN(userQ)
    ? '未填寫商'
    : rawR === '' || userR === 0
      ? `商 ${userQ}（餘數 0）`
      : `商 ${userQ}，餘數 ${userR}`;

  if (userQ === quotient && userR === remainder) {
    return {
      isCorrect: true,
      diagnosisTitle: '答對了！',
      diagnosisDetail:
        remainder === 0
          ? `驗算：${divisor} × ${quotient} = ${dividend}，完全正確！`
          : `驗算：${divisor} × ${quotient} + ${remainder} = ${dividend}，且餘數 ${remainder} < 除數 ${divisor}，非常標準！`,
      correctDisplay,
      userDisplay,
    };
  }

  // 1. Remainder >= divisor (classic Grade 3 misconception!)
  if (!Number.isNaN(userR) && userR >= divisor) {
    return {
      isCorrect: false,
      errorType: 'remainder_ge_divisor',
      diagnosisTitle: '餘數太大了，還可以繼續分！',
      diagnosisDetail: `你填的餘數是 ${userR}，但除數只有 ${divisor}（${userR} ≥ ${divisor}）。記得口訣：「餘數一定要小於除數」，商應該再多加上 ${Math.floor(userR / divisor)}。`,
      correctDisplay,
      userDisplay,
    };
  }

  // 2. Zero placeholder missed (e.g., 82 ÷ 4 = 20...2 written as 2...2, or 315 ÷ 3 = 105 written as 15)
  const qStr = String(quotient);
  if (!Number.isNaN(userQ) && qStr.includes('0')) {
    const stripped = qStr.replace(/0/g, '');
    if (String(userQ) === stripped || (qStr.endsWith('0') && userQ === Math.floor(quotient / 10))) {
      return {
        isCorrect: false,
        errorType: 'zero_placeholder_missed',
        diagnosisTitle: '商的位數漏補 0 了！',
        diagnosisDetail: `把下一位數字拉下來後如果「不夠除」，上面對應的位數一定要補寫 0 佔位。正確的商是 ${quotient}，不是 ${userQ}。`,
        correctDisplay,
        userDisplay,
      };
    }
  }

  // 3. Quotient right, remainder wrong
  if (userQ === quotient && userR !== remainder) {
    if (remainder > 0 && (rawR === '' || userR === 0)) {
      return {
        isCorrect: false,
        errorType: 'remainder_omitted_or_extra',
        diagnosisTitle: '商算對了，但漏寫了餘數！',
        diagnosisDetail: `${divisor} × ${quotient} = ${divisor * quotient}，和 ${dividend} 還相差 ${remainder}，所以餘數是 ${remainder} 喔。`,
        correctDisplay,
        userDisplay,
      };
    }
    if (remainder === 0 && userR > 0) {
      return {
        isCorrect: false,
        errorType: 'remainder_omitted_or_extra',
        diagnosisTitle: '這題剛好整除，沒有餘數喔！',
        diagnosisDetail: `${divisor} × ${quotient} = ${dividend}，剛好分完沒有剩下，所以餘數是 0（可不填或填 0）。`,
        correctDisplay,
        userDisplay,
      };
    }
    return {
      isCorrect: false,
      errorType: 'multiplication_fact_error',
      diagnosisTitle: '商對了，最後相減算餘數時有點小失誤',
      diagnosisDetail: `檢查看看減法：${dividend} − (${divisor} × ${quotient}) = ${dividend} − ${divisor * quotient} = ${remainder}。`,
      correctDisplay,
      userDisplay,
    };
  }

  // 4. Quotient off by 1
  if (!Number.isNaN(userQ) && Math.abs(userQ - quotient) === 1) {
    const userProd = userQ * divisor;
    const hint =
      userQ > quotient
        ? `${divisor} × ${userQ} = ${userProd}，超過了 ${dividend}，所以商要縮小 1 變成 ${quotient}。`
        : `${divisor} × ${userQ} = ${userProd}，離 ${dividend} 還差 ${dividend - userProd}（還夠再分 1 份），所以商應該是 ${quotient}。`;
    return {
      isCorrect: false,
      errorType: 'quotient_off_by_one',
      diagnosisTitle: userQ > quotient ? '試商偏大了 1' : '試商偏小了 1',
      diagnosisDetail: hint,
      correctDisplay,
      userDisplay,
    };
  }

  // 5. Place value / tens-hundreds alignment error on multi-digit dividends
  if (dividend >= 20 && !Number.isNaN(userQ) && (String(userQ).length !== qStr.length || Math.abs(userQ - quotient) >= 5)) {
    return {
      isCorrect: false,
      errorType: 'place_value_alignment',
      diagnosisTitle: '直式位值或退位計算出了問題',
      diagnosisDetail: `多位數除法要從最高位開始，一位一位分完後把餘數和下一位合起來再除。用估算檢驗：${divisor} × ${quotient} = ${divisor * quotient} 才接近 ${dividend}。`,
      correctDisplay,
      userDisplay,
    };
  }

  // 6. Default: multiplication / subtraction calculation error
  return {
    isCorrect: false,
    errorType: 'multiplication_fact_error',
    diagnosisTitle: '乘法口訣或計算需要再檢查',
    diagnosisDetail: `試著想想 ${divisor} 乘以多少最接近 ${dividend}：${divisor} × ${quotient} = ${divisor * quotient}，剩下 ${remainder}。`,
    correctDisplay,
    userDisplay,
  };
}

/**
 * Generates an exact Taiwanese elementary school step-by-step vertical long division walkthrough
 */
export function buildLongDivisionWalkthrough(question: DivisionQuestion): LongDivisionWalkthrough {
  const { dividend, divisor, quotient, remainder, answerMode } = question;
  const dividendStr = String(dividend);
  const digits = dividendStr.split('').map(Number);
  const len = digits.length;

  const placeNamesForLen = (length: number): string[] => {
    if (length === 1) return ['個位'];
    if (length === 2) return ['十位', '個位'];
    if (length === 3) return ['百位', '十位', '個位'];
    return ['千位', '百位', '十位', '個位'].slice(4 - length);
  };
  const placeNames = placeNamesForLen(len);

  const quotientCols: (number | null)[] = Array(len).fill(null);
  const workRows: LongDivisionStepRow[] = [];
  const steps: SolutionStep[] = [];

  let stepNum = 1;
  steps.push({
    stepNumber: stepNum++,
    title: '列出直式除法算式',
    explanation: `被除數 ${dividend} 寫在除號裡面，除數 ${divisor} 寫在除號左邊，我們要從最左邊的「${placeNames[0]}」開始分。`,
    formula: `${dividend} ÷ ${divisor}`,
    revealedQuotientCols: [],
    activeCol: 0,
    visibleRowCount: 0,
    stage: 'setup',
  });

  let currentVal = 0;
  let started = false;
  const revealedCols: number[] = [];

  for (let i = 0; i < len; i++) {
    const d = digits[i];
    const place = placeNames[i];
    currentVal = currentVal * 10 + d;

    // Leading digit smaller than divisor (e.g. 248 ÷ 4 -> 2 < 4, combine with tens to get 24)
    if (!started && currentVal < divisor && i < len - 1) {
      steps.push({
        stepNumber: stepNum++,
        title: `${place}不夠分，改看前兩位`,
        explanation: `${place}的 ${d} 比除數 ${divisor} 小，不夠分給 ${divisor} 份，所以把${place}和${placeNames[i + 1]}合起來看，變成 ${currentVal * 10 + digits[i + 1]} 個${placeNames[i + 1]}。`,
        formula: `${d} < ${divisor} → 合併看前兩位`,
        tip: '最高位不夠除時，商的第一位會寫在下一位的上方，前面不用補 0。',
        revealedQuotientCols: [...revealedCols],
        activeCol: i + 1,
        visibleRowCount: workRows.length,
        stage: 'divide',
      });
      continue;
    }

    const qDigit = Math.floor(currentVal / divisor);
    const product = qDigit * divisor;
    const diff = currentVal - product;

    // Special case: started already, and currentVal < divisor -> ZERO PLACEHOLDER!
    if (started && qDigit === 0) {
      quotientCols[i] = 0;
      revealedCols.push(i);
      const isLast = i === len - 1;

      steps.push({
        stepNumber: stepNum++,
        title: `${place}不夠除，商要補 0！`,
        explanation: isLast
          ? `拉下來的數字合起來是 ${currentVal}，比除數 ${divisor} 小，不夠分，所以在${place}的商寫上 0 佔位，剩下的 ${currentVal} 就是餘數。`
          : `拉下來的數字合起來是 ${currentVal}，比除數 ${divisor} 小，不夠分！記得在${place}的商寫上 0 佔位，再把${placeNames[i + 1]}拉下來。`,
        formula: `${currentVal} ÷ ${divisor} = 0 ⋯ ${currentVal}`,
        tip: '重點口訣：拉下來不夠除，商上面一定要補 0！',
        revealedQuotientCols: [...revealedCols],
        activeCol: i,
        visibleRowCount: workRows.length,
        stage: 'divide',
      });

      // Push explicit 0 subtraction row so the vertical diagram clearly shows the remainder or bring-down
      workRows.push({
        type: 'subtract',
        endCol: i,
        value: 0,
        placeLabel: place,
      });

      if (!isLast) {
        workRows.push({
          type: 'remainder',
          endCol: i,
          value: currentVal,
          broughtDownDigit: digits[i + 1],
          placeLabel: place,
        });
        steps.push({
          stepNumber: stepNum++,
          title: `把${placeNames[i + 1]}的 ${digits[i + 1]} 放下來`,
          explanation: `將剩下的 ${currentVal} 與放下來${placeNames[i + 1]}的 ${digits[i + 1]} 合併成 ${currentVal * 10 + digits[i + 1]}，繼續除以 ${divisor}。`,
          formula: `合併為 ${currentVal * 10 + digits[i + 1]}`,
          revealedQuotientCols: [...revealedCols],
          activeCol: i + 1,
          visibleRowCount: workRows.length,
          stage: 'bring_down',
        });
      } else {
        workRows.push({
          type: 'remainder',
          endCol: i,
          value: currentVal,
          placeLabel: place,
        });
      }
      continue;
    }

    started = true;
    quotientCols[i] = qDigit;
    revealedCols.push(i);

    // Step A: Estimate quotient & multiply
    const nextMultiple = (qDigit + 1) * divisor;
    steps.push({
      stepNumber: stepNum++,
      title: `分${place}：用乘法找商（寫 ${qDigit}）`,
      explanation: `看 ${currentVal} 裡面最多有幾個 ${divisor}？想乘法口訣：${divisor} × ${qDigit} = ${product}（不超過 ${currentVal}），而 ${divisor} × ${qDigit + 1} = ${nextMultiple}（太大了）。所以在${place}上方寫商 ${qDigit}，下方寫 ${product}。`,
      formula: `${divisor} × ${qDigit} = ${product}`,
      revealedQuotientCols: [...revealedCols],
      activeCol: i,
      visibleRowCount: workRows.length + 1,
      stage: 'multiply',
    });

    workRows.push({
      type: 'subtract',
      endCol: i,
      value: product,
      placeLabel: place,
    });

    // Step B: Subtract
    const isLast = i === len - 1;
    workRows.push({
      type: 'remainder',
      endCol: i,
      value: diff,
      broughtDownDigit: !isLast ? digits[i + 1] : undefined,
      placeLabel: place,
    });

    if (!isLast) {
      const nextCombined = diff * 10 + digits[i + 1];
      steps.push({
        stepNumber: stepNum++,
        title: `相減得 ${diff}，把${placeNames[i + 1]}的 ${digits[i + 1]} 放下來`,
        explanation: `${currentVal} − ${product} = ${diff}（檢查：${diff} < ${divisor}）。把${placeNames[i + 1]}的 ${digits[i + 1]} 放下來，合起來變成 ${nextCombined}，準備繼續分。`,
        formula: `${currentVal} − ${product} = ${diff}，拉下 ${digits[i + 1]} → ${nextCombined}`,
        revealedQuotientCols: [...revealedCols],
        activeCol: i + 1,
        visibleRowCount: workRows.length,
        stage: 'bring_down',
      });
    } else {
      steps.push({
        stepNumber: stepNum++,
        title: diff === 0 ? '相減得 0，剛好整除！' : `相減得餘數 ${diff}`,
        explanation:
          diff === 0
            ? `${currentVal} − ${product} = 0，全部都分完了沒有剩下！所以商是 ${quotient}，餘數是 0。`
            : `${currentVal} − ${product} = ${diff}。檢查餘數：${diff} 比除數 ${divisor} 小（${diff} < ${divisor}），確定不能再分了！`,
        formula: `${currentVal} − ${product} = ${diff}`,
        revealedQuotientCols: [...revealedCols],
        activeCol: i,
        visibleRowCount: workRows.length,
        stage: 'subtract',
      });
    }

    currentVal = diff;
  }

  const verificationFormula =
    remainder === 0
      ? `${divisor} × ${quotient} = ${dividend}`
      : `${divisor} × ${quotient} + ${remainder} = ${dividend}`;
  const remainderCheckFormula = `${remainder} < ${divisor}`;

  // Final verification step
  steps.push({
    stepNumber: stepNum++,
    title: '檢查與驗算',
    explanation: `用乘法反推驗算：${verificationFormula}，而且餘數 ${remainder} 小於除數 ${divisor}，代表計算正確！`,
    formula: `驗算：${verificationFormula}`,
    tip: '養成每次驗算的習慣，就能抓出 9 成以上的粗心錯誤。',
    revealedQuotientCols: [...revealedCols],
    activeCol: null,
    visibleRowCount: workRows.length,
    stage: 'verify',
  });

  // Word problem conclusion step
  if (answerMode === 'word_ceiling' || answerMode === 'word_floor') {
    const expected =
      question.expectedSingleAnswer ??
      (answerMode === 'word_ceiling' && remainder > 0 ? quotient + 1 : quotient);
    const qUnit = question.quotientUnit ?? '份';
    const rUnit = question.remainderUnit ?? '個';

    steps.push({
      stepNumber: stepNum++,
      title: answerMode === 'word_ceiling' ? '應用題判斷：餘數進一法（+1）' : '應用題判斷：餘數去尾法（捨去）',
      explanation:
        answerMode === 'word_ceiling'
          ? remainder > 0
            ? `商是 ${quotient} ${qUnit}，還剩下 ${remainder} ${rUnit}。因為題目要把全部都裝完／載完，剩下的 ${remainder} ${rUnit} 也需要多準備 1 ${qUnit}，所以 ${quotient} + 1 = ${expected} ${qUnit}。`
            : `剛好整除沒有剩下，所以需要 ${expected} ${qUnit}。`
          : remainder > 0
            ? `商是 ${quotient} ${qUnit}，還剩下 ${remainder} ${rUnit}。因為剩下的 ${remainder} ${rUnit} 不夠再湊滿 1 ${qUnit}，所以餘數要捨去，最多只有 ${expected} ${qUnit}。`
            : `剛好整除，所以是 ${expected} ${qUnit}。`,
      formula:
        answerMode === 'word_ceiling' && remainder > 0
          ? `${quotient} + 1 = ${expected}（${qUnit}）`
          : `答案：${expected}（${qUnit}）`,
      revealedQuotientCols: [...revealedCols],
      activeCol: null,
      visibleRowCount: workRows.length,
      stage: 'word_conclusion',
    });
  }

  return {
    dividendStr,
    divisor,
    quotientCols,
    workRows,
    steps,
    verificationFormula,
    remainderCheckFormula,
  };
}

// ---------- Procedural Generators ----------

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

let genCounter = 1;
function nextId(prefix: string): string {
  genCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${genCounter}`;
}

const WORD_CEILING_TEMPLATES = [
  (total: number, perGroup: number) => ({
    prompt: `三年級校外教學有 ${total} 位學生要搭小巴士，每輛車最多可以坐 ${perGroup} 人，至少需要幾輛車才能讓大家都上車？`,
    quotientUnit: '輛',
    remainderUnit: '人',
    skillTag: '餘數進一法（搭車問題）',
  }),
  (total: number, perGroup: number) => ({
    prompt: `麵包店烤了 ${total} 個菠蘿麵包，每 ${perGroup} 個裝成 1 盒，全部裝完至少需要幾個盒子？`,
    quotientUnit: '個',
    remainderUnit: '個麵包',
    skillTag: '餘數進一法（裝盒問題）',
  }),
  (total: number, perGroup: number) => ({
    prompt: `班上共借了 ${total} 本繪本，每個書籃最多放 ${perGroup} 本，要把所有書都放進籃子，至少需要幾個書籃？`,
    quotientUnit: '個',
    remainderUnit: '本書',
    skillTag: '餘數進一法（整理物品）',
  }),
  (total: number, perGroup: number) => ({
    prompt: `假日有 ${total} 位遊客要搭天鵝船，每艘船最多坐 ${perGroup} 人，至少要租幾艘船才夠大家坐？`,
    quotientUnit: '艘',
    remainderUnit: '人',
    skillTag: '餘數進一法（租船問題）',
  }),
];

const WORD_FLOOR_TEMPLATES = [
  (total: number, perGroup: number) => ({
    prompt: `小宇有 ${total} 元，想買每枝 ${perGroup} 元的彩虹鉛筆，最多可以買幾枝？`,
    quotientUnit: '枝',
    remainderUnit: '元',
    skillTag: '餘數去尾法（購物問題）',
  }),
  (total: number, perGroup: number) => ({
    prompt: `一條彩帶長 ${total} 公分，做一朵蝴蝶結需要 ${perGroup} 公分，這條彩帶最多可以做幾朵完整的蝴蝶結？`,
    quotientUnit: '朵',
    remainderUnit: '公分',
    skillTag: '餘數去尾法（裁剪問題）',
  }),
  (total: number, perGroup: number) => ({
    prompt: `水果行有 ${total} 顆橘子，每 ${perGroup} 顆裝成一袋禮盒出售，最多可以裝滿幾袋？`,
    quotientUnit: '袋',
    remainderUnit: '顆',
    skillTag: '餘數去尾法（完整裝袋）',
  }),
  (total: number, perGroup: number) => ({
    prompt: `阿姨包了 ${total} 顆水餃，每 ${perGroup} 顆裝滿一盤端上桌，最多可以裝滿幾盤？`,
    quotientUnit: '盤',
    remainderUnit: '顆',
    skillTag: '餘數去尾法（分盤問題）',
  }),
];

const WORD_QUOTIENT_REMAINDER_TEMPLATES = [
  (total: number, perGroup: number) => ({
    prompt: `老師買了 ${total} 張貼紙，平分給 ${perGroup} 位小朋友，每人可以分到幾張？還剩下幾張？`,
    quotientUnit: '張',
    remainderUnit: '張',
    skillTag: '平分應用（等分除）',
  }),
  (total: number, perGroup: number) => ({
    prompt: `烘焙坊做了 ${total} 塊手工餅乾，每 ${perGroup} 塊裝成 1 包，可以裝成幾包？還剩下幾塊？`,
    quotientUnit: '包',
    remainderUnit: '塊',
    skillTag: '分裝應用（包含除）',
  }),
];

export function generateQuestionForUnit(
  unit: DivisionUnit,
  difficulty: DifficultyLevel = 'standard'
): DivisionQuestion {
  if (unit === 'basic_exact') {
    const divisor = difficulty === 'basic' ? randInt(2, 6) : randInt(3, 9);
    const quotient = difficulty === 'basic' ? randInt(2, 7) : randInt(4, 9);
    return createQuestion({
      id: nextId('gen-be'),
      unit,
      difficulty,
      dividend: divisor * quotient,
      divisor,
      answerMode: 'quotient_remainder',
      skillTag: `${divisor} 的乘法整除`,
    });
  }

  if (unit === 'basic_remainder') {
    const divisor = difficulty === 'basic' ? randInt(2, 5) : randInt(4, 9);
    const quotient = difficulty === 'basic' ? randInt(2, 6) : randInt(4, 9);
    const remainder = randInt(1, divisor - 1);
    return createQuestion({
      id: nextId('gen-br'),
      unit,
      difficulty,
      dividend: divisor * quotient + remainder,
      divisor,
      answerMode: 'quotient_remainder',
      skillTag: '表內有餘數除法',
    });
  }

  if (unit === 'two_digit_vertical') {
    if (difficulty === 'basic') {
      // No regrouping in tens
      const divisor = pick([2, 3, 4]);
      const tens = randInt(1, Math.floor(9 / divisor)) * divisor;
      const ones = randInt(0, 9);
      const dividend = tens * 10 + ones;
      return createQuestion({
        id: nextId('gen-2d'),
        unit,
        difficulty,
        dividend,
        divisor,
        answerMode: 'quotient_remainder',
        skillTag: ones < divisor ? '商個位補 0' : '二位數無退位直式',
      });
    }
    if (difficulty === 'challenge') {
      // With regrouping and remainder or ending-zero quotient
      const useZeroEnding = Math.random() < 0.35;
      if (useZeroEnding) {
        const divisor = randInt(3, 8);
        const qTens = randInt(1, Math.min(4, Math.floor(9 / divisor)));
        const rem = randInt(1, divisor - 1);
        const dividend = qTens * 10 * divisor + rem;
        return createQuestion({
          id: nextId('gen-2d'),
          unit,
          difficulty,
          dividend,
          divisor,
          answerMode: 'quotient_remainder',
          skillTag: '商個位補 0 有餘數',
        });
      }
      const divisor = randInt(4, 9);
      const dividend = randInt(Math.max(40, divisor * 11), 98);
      return createQuestion({
        id: nextId('gen-2d'),
        unit,
        difficulty,
        dividend,
        divisor,
        answerMode: 'quotient_remainder',
        skillTag: '二位數退位直式',
      });
    }
    // standard
    const divisor = randInt(2, 7);
    const dividend = randInt(Math.max(24, divisor * 10 + 1), 96);
    return createQuestion({
      id: nextId('gen-2d'),
      unit,
      difficulty,
      dividend,
      divisor,
      answerMode: 'quotient_remainder',
      skillTag: '二位數除以一位數',
    });
  }

  if (unit === 'three_digit_vertical') {
    if (difficulty === 'basic') {
      // Clean hundreds divisible or simple 2-digit quotient
      const divisor = randInt(2, 5);
      const q = randInt(22, 95);
      const rem = Math.random() < 0.5 ? 0 : randInt(1, divisor - 1);
      const dividend = Math.max(100, q * divisor + rem);
      return createQuestion({
        id: nextId('gen-3d'),
        unit,
        difficulty,
        dividend: dividend >= 100 ? dividend : dividend + divisor * 30,
        divisor,
        answerMode: 'quotient_remainder',
        skillTag: '三位數基礎直式',
      });
    }
    if (difficulty === 'challenge') {
      // Middle-zero quotient (e.g. 315 ÷ 3 = 105, 624 ÷ 6 = 104, 418 ÷ 4 = 104...2)
      const divisor = randInt(2, 8);
      const h = randInt(1, Math.floor(9 / divisor));
      const onesQ = randInt(1, 9);
      const rem = randInt(0, divisor - 1);
      const dividend = (h * 100 + onesQ) * divisor + rem;
      if (dividend >= 100 && dividend <= 999) {
        return createQuestion({
          id: nextId('gen-3d'),
          unit,
          difficulty,
          dividend,
          divisor,
          answerMode: 'quotient_remainder',
          skillTag: '商中間補 0 挑戰',
        });
      }
    }
    const divisor = randInt(3, 9);
    const dividend = randInt(125, 895);
    return createQuestion({
      id: nextId('gen-3d'),
      unit,
      difficulty,
      dividend,
      divisor,
      answerMode: 'quotient_remainder',
      skillTag: '三位數除以一位數',
    });
  }

  // Word problem
  const modeRoll = Math.random();
  const divisor = difficulty === 'basic' ? randInt(3, 6) : randInt(4, 9);
  const quotient = difficulty === 'challenge' ? randInt(11, 24) : randInt(4, 12);
  const remainder = randInt(1, divisor - 1);
  const dividend = divisor * quotient + remainder;

  if (modeRoll < 0.4) {
    const tpl = pick(WORD_CEILING_TEMPLATES)(dividend, divisor);
    return createQuestion({
      id: nextId('gen-wp'),
      unit: 'word_problem',
      difficulty,
      dividend,
      divisor,
      answerMode: 'word_ceiling',
      ...tpl,
    });
  }
  if (modeRoll < 0.8) {
    const tpl = pick(WORD_FLOOR_TEMPLATES)(dividend, divisor);
    return createQuestion({
      id: nextId('gen-wp'),
      unit: 'word_problem',
      difficulty,
      dividend,
      divisor,
      answerMode: 'word_floor',
      ...tpl,
    });
  }
  const tpl = pick(WORD_QUOTIENT_REMAINDER_TEMPLATES)(dividend, divisor);
  return createQuestion({
    id: nextId('gen-wp'),
    unit: 'word_problem',
    difficulty,
    dividend,
    divisor,
    answerMode: 'quotient_remainder',
    ...tpl,
  });
}

/**
 * Generates a balanced 6-question Grade 3 diagnostic assessment covering all key skills
 */
export function generateDiagnosticQuiz(): DivisionQuestion[] {
  return [
    generateQuestionForUnit('basic_exact', 'standard'),
    generateQuestionForUnit('basic_remainder', 'standard'),
    generateQuestionForUnit('two_digit_vertical', 'standard'),
    // Guaranteed zero-placeholder test item
    createQuestion({
      id: nextId('diag-zero'),
      unit: 'two_digit_vertical',
      difficulty: 'challenge',
      dividend: pick([62, 83, 92, 61, 82]),
      divisor: pick([3, 4]),
      answerMode: 'quotient_remainder',
      skillTag: '商尾數補 0 診斷',
    }),
    generateQuestionForUnit('three_digit_vertical', 'standard'),
    generateQuestionForUnit('word_problem', 'standard'),
  ].map((q) => {
    // Make sure diagnostic zero-placeholder item truly has a 0 in quotient
    if (q.skillTag === '商尾數補 0 診斷') {
      const pairs: [number, number][] = [
        [62, 3],
        [83, 4],
        [61, 3],
        [82, 4],
        [92, 3],
      ];
      const [divd, divs] = pick(pairs);
      return createQuestion({
        id: q.id,
        unit: 'two_digit_vertical',
        difficulty: 'challenge',
        dividend: divd,
        divisor: divs,
        answerMode: 'quotient_remainder',
        skillTag: '商個位補 0 診斷',
      });
    }
    return q;
  });
}

/**
 * Generates a 3-stage scaffolded Personalized Advanced Practice set targeting specific error types!
 * Stage 1 (熱身鞏固) -> Stage 2 (對症核心) -> Stage 3 (進階挑戰遷移)
 */
export function generatePersonalizedSet(
  targetErrors: ErrorType[],
  count: 6 | 9 = 6
): DivisionQuestion[] {
  const activeErrors: ErrorType[] =
    targetErrors.length > 0 ? targetErrors : ['remainder_ge_divisor', 'zero_placeholder_missed', 'word_problem_remainder_logic'];

  const perStage = count / 3; // 2 or 3 questions per stage
  const result: DivisionQuestion[] = [];
  const usedPairs = new Set<string>();

  const buildForErrorAndStage = (errorType: ErrorType, stage: 1 | 2 | 3): DivisionQuestion => {
    for (let attempt = 0; attempt < 25; attempt++) {
      let q: DivisionQuestion;

      switch (errorType) {
        case 'remainder_ge_divisor': {
          if (stage === 1) {
            // Small divisors with remainder = divisor - 1 (tests boundary of r < d)
            const divisor = randInt(3, 6);
            const quotient = randInt(3, 7);
            const dividend = divisor * quotient + (divisor - 1);
            q = createQuestion({
              id: nextId('adp-rem1'),
              unit: 'basic_remainder',
              difficulty: 'basic',
              dividend,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '餘數最大邊界檢核',
            });
          } else if (stage === 2) {
            const divisor = randInt(6, 9);
            const quotient = randInt(5, 9);
            const remainder = randInt(divisor - 2, divisor - 1);
            q = createQuestion({
              id: nextId('adp-rem2'),
              unit: 'basic_remainder',
              difficulty: 'standard',
              dividend: divisor * quotient + remainder,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '大除數餘數精準試商',
            });
          } else {
            const divisor = randInt(5, 9);
            const quotient = randInt(12, 24);
            const remainder = divisor - 1;
            q = createQuestion({
              id: nextId('adp-rem3'),
              unit: 'two_digit_vertical',
              difficulty: 'challenge',
              dividend: divisor * quotient + remainder,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '多位數餘數檢驗挑戰',
            });
          }
          break;
        }

        case 'zero_placeholder_missed': {
          if (stage === 1) {
            // 2-digit ending in 0 quotient (e.g. 41 ÷ 2 = 20...1, 62 ÷ 3 = 20...2)
            const divisor = randInt(2, 4);
            const qTens = randInt(2, Math.floor(9 / divisor));
            const rem = randInt(1, divisor - 1);
            q = createQuestion({
              id: nextId('adp-z1'),
              unit: 'two_digit_vertical',
              difficulty: 'basic',
              dividend: qTens * 10 * divisor + rem,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '商個位補 0 熱身',
            });
          } else if (stage === 2) {
            // 3-digit middle zero exact (e.g. 315 ÷ 3 = 105, 428 ÷ 4 = 107)
            const divisor = randInt(2, 6);
            const h = randInt(1, Math.floor(9 / divisor));
            const ones = randInt(2, 9);
            q = createQuestion({
              id: nextId('adp-z2'),
              unit: 'three_digit_vertical',
              difficulty: 'standard',
              dividend: (h * 100 + ones) * divisor,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '商中間補 0 核心',
            });
          } else {
            // 3-digit middle or tail zero with remainder
            const divisor = randInt(3, 8);
            const h = randInt(1, Math.floor(9 / divisor));
            const ones = randInt(1, 8);
            const rem = randInt(1, divisor - 1);
            q = createQuestion({
              id: nextId('adp-z3'),
              unit: 'three_digit_vertical',
              difficulty: 'challenge',
              dividend: (h * 100 + ones) * divisor + rem,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '商中間補 0 且有餘數',
            });
          }
          break;
        }

        case 'quotient_off_by_one': {
          if (stage === 1) {
            const divisor = randInt(4, 7);
            const quotient = randInt(5, 8);
            const rem = pick([1, divisor - 1]);
            q = createQuestion({
              id: nextId('adp-q1'),
              unit: 'basic_remainder',
              difficulty: 'basic',
              dividend: divisor * quotient + rem,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '鄰近倍數精準試商',
            });
          } else if (stage === 2) {
            const divisor = randInt(6, 9);
            const quotient = randInt(6, 9);
            const rem = randInt(1, divisor - 1);
            q = createQuestion({
              id: nextId('adp-q2'),
              unit: 'basic_remainder',
              difficulty: 'standard',
              dividend: divisor * quotient + rem,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '6~9 高段口訣試商',
            });
          } else {
            const divisor = randInt(6, 9);
            const dividend = randInt(180, 720);
            q = createQuestion({
              id: nextId('adp-q3'),
              unit: 'three_digit_vertical',
              difficulty: 'challenge',
              dividend,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '三位數連續試商進階',
            });
          }
          break;
        }

        case 'word_problem_remainder_logic': {
          const divisor = stage === 1 ? randInt(4, 6) : randInt(5, 9);
          const quotient = stage === 3 ? randInt(12, 22) : randInt(5, 9);
          const rem = randInt(1, divisor - 1);
          const dividend = divisor * quotient + rem;
          const isCeiling = stage === 1 ? true : stage === 2 ? false : Math.random() < 0.5;
          const tpl = isCeiling
            ? pick(WORD_CEILING_TEMPLATES)(dividend, divisor)
            : pick(WORD_FLOOR_TEMPLATES)(dividend, divisor);
          q = createQuestion({
            id: nextId(`adp-wp${stage}`),
            unit: 'word_problem',
            difficulty: stage === 1 ? 'basic' : stage === 2 ? 'standard' : 'challenge',
            dividend,
            divisor,
            answerMode: isCeiling ? 'word_ceiling' : 'word_floor',
            ...tpl,
          });
          break;
        }

        case 'place_value_alignment': {
          if (stage === 1) {
            const divisor = pick([2, 3]);
            const dividend = randInt(42, 87);
            q = createQuestion({
              id: nextId('adp-pv1'),
              unit: 'two_digit_vertical',
              difficulty: 'basic',
              dividend,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '十位退位對齊熱身',
            });
          } else if (stage === 2) {
            const divisor = randInt(4, 7);
            const dividend = randInt(54, 98);
            q = createQuestion({
              id: nextId('adp-pv2'),
              unit: 'two_digit_vertical',
              difficulty: 'standard',
              dividend,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '二位數退位直式核心',
            });
          } else {
            const divisor = randInt(3, 8);
            const dividend = randInt(235, 875);
            q = createQuestion({
              id: nextId('adp-pv3'),
              unit: 'three_digit_vertical',
              difficulty: 'challenge',
              dividend,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '三位數連續退位挑戰',
            });
          }
          break;
        }

        case 'remainder_omitted_or_extra': {
          const isExact = stage === 1 ? Math.random() < 0.5 : stage === 2 ? false : Math.random() < 0.4;
          const divisor = randInt(3, 9);
          const quotient = stage === 3 ? randInt(12, 28) : randInt(4, 9);
          const rem = isExact ? 0 : randInt(1, divisor - 1);
          q = createQuestion({
            id: nextId(`adp-ro${stage}`),
            unit: stage === 3 ? 'two_digit_vertical' : isExact ? 'basic_exact' : 'basic_remainder',
            difficulty: stage === 1 ? 'basic' : stage === 2 ? 'standard' : 'challenge',
            dividend: divisor * quotient + rem,
            divisor,
            answerMode: 'quotient_remainder',
            skillTag: isExact ? '整除與餘數辨識' : '有餘數完整作答',
          });
          break;
        }

        case 'multiplication_fact_error':
        default: {
          if (stage === 1) {
            const divisor = randInt(6, 9);
            const quotient = randInt(4, 9);
            q = createQuestion({
              id: nextId('adp-mf1'),
              unit: 'basic_exact',
              difficulty: 'basic',
              dividend: divisor * quotient,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '高段九九乘法反推',
            });
          } else if (stage === 2) {
            const divisor = randInt(6, 9);
            const quotient = randInt(4, 9);
            const rem = randInt(1, divisor - 1);
            q = createQuestion({
              id: nextId('adp-mf2'),
              unit: 'basic_remainder',
              difficulty: 'standard',
              dividend: divisor * quotient + rem,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '乘減驗算精熟練習',
            });
          } else {
            const divisor = randInt(5, 9);
            const dividend = randInt(132, 489);
            q = createQuestion({
              id: nextId('adp-mf3'),
              unit: 'three_digit_vertical',
              difficulty: 'challenge',
              dividend,
              divisor,
              answerMode: 'quotient_remainder',
              skillTag: '多位數乘減混合挑戰',
            });
          }
          break;
        }
      }

      const key = `${q.dividend}-${q.divisor}-${q.answerMode}`;
      if (!usedPairs.has(key) || attempt === 24) {
        usedPairs.add(key);
        const stageLabels = {
          1: '第 1 階：觀念熱身',
          2: '第 2 階：對症核心',
          3: '第 3 階：進階遷移',
        };
        return {
          ...q,
          adaptiveStage: stage,
          adaptiveTargetError: errorType,
          adaptiveReason: `針對「${ERROR_TYPE_METADATA[errorType].shortLabel}」· ${stageLabels[stage]}`,
        };
      }
    }
    return generateQuestionForUnit('basic_remainder', 'standard');
  };

  const stages: (1 | 2 | 3)[] = [1, 2, 3];
  for (const stage of stages) {
    for (let i = 0; i < perStage; i++) {
      const targetErr = activeErrors[i % activeErrors.length];
      result.push(buildForErrorAndStage(targetErr, stage));
    }
  }

  return result;
}
