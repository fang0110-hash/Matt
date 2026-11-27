import { Check, Delete } from 'lucide-react';

interface TouchKeypadProps {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onSubmit: () => void;
  submitDisabled?: boolean;
  submitLabel?: string;
  activeFieldLabel?: string;
}

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function TouchKeypad({
  onDigit,
  onBackspace,
  onClear,
  onSubmit,
  submitDisabled = false,
  submitLabel = '批改答案',
  activeFieldLabel,
}: TouchKeypadProps) {
  return (
    <div className="bg-[#FFF9EB] border-2 border-[#3E3228] rounded-2xl p-3 sm:p-4 shadow-[2.5px_2.5px_0px_#3E3228] space-y-2.5 select-none">
      {activeFieldLabel && (
        <div className="flex items-center justify-between text-xs text-[#6B5B4E] px-1">
          <span>
            正在輸入：
            <strong className="text-[#2D231B] font-bold">{activeFieldLabel}</strong>
          </span>
          <span>輕點數字鍵作答</span>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        {DIGITS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => onDigit(d)}
            className="h-12 sm:h-13 rounded-xl bg-white border-2 border-[#3E3228] shadow-[2px_2px_0px_#3E3228] text-xl font-bold math-num text-[#2D231B] hover:bg-[#FFF3D6] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center"
          >
            {d}
          </button>
        ))}

        <button
          type="button"
          onClick={onClear}
          className="h-12 sm:h-13 rounded-xl bg-[#FDECE8] border-2 border-[#3E3228] shadow-[2px_2px_0px_#3E3228] text-sm font-bold text-[#B63A2E] hover:bg-[#FADBD4] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center"
        >
          清空
        </button>

        <button
          type="button"
          onClick={() => onDigit('0')}
          className="h-12 sm:h-13 rounded-xl bg-white border-2 border-[#3E3228] shadow-[2px_2px_0px_#3E3228] text-xl font-bold math-num text-[#2D231B] hover:bg-[#FFF3D6] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center"
        >
          0
        </button>

        <button
          type="button"
          onClick={onBackspace}
          aria-label="倒退一格"
          className="h-12 sm:h-13 rounded-xl bg-[#FFF3D6] border-2 border-[#3E3228] shadow-[2px_2px_0px_#3E3228] text-[#2D231B] hover:bg-[#FFE6AD] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center"
        >
          <Delete className="w-5 h-5" />
        </button>
      </div>

      <button
        type="button"
        disabled={submitDisabled}
        onClick={onSubmit}
        className="w-full h-12 sm:h-13 rounded-xl sketch-btn-primary text-base font-bold disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <Check className="w-5 h-5" />
        {submitLabel}
      </button>
    </div>
  );
}
