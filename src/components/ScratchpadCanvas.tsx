import { PointerEvent, useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, RotateCcw } from 'lucide-react';

interface ScratchpadCanvasProps {
  equationHint: string;
}

type ToolMode = 'pen' | 'eraser';

const PEN_COLORS = [
  { id: 'ink', color: '#2D231B', label: '鉛筆黑' },
  { id: 'blue', color: '#2589D8', label: '蠟筆藍' },
  { id: 'coral', color: '#D94E41', label: '紅筆標記' },
];

export function ScratchpadCanvas({ equationHint }: ScratchpadCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  const [tool, setTool] = useState<ToolMode>('pen');
  const [penColor, setPenColor] = useState('#2D231B');

  const drawPaperGrid = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(0, 0, w, h);

    // Subtle elementary math notebook grid lines
    ctx.strokeStyle = '#EFE5D4';
    ctx.lineWidth = 1;
    const step = 28;
    ctx.beginPath();
    for (let x = step; x < w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  };

  const resetCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawPaperGrid(ctx, canvas.width, canvas.height);
  };

  useEffect(() => {
    resetCanvas();
  }, [equationHint]);

  const getPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPosRef.current = getPoint(e);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPosRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'eraser') {
      ctx.strokeStyle = '#FFFDF8';
      ctx.lineWidth = 22;
    } else {
      ctx.strokeStyle = penColor;
      ctx.lineWidth = 3.5;
    }

    ctx.stroke();
    lastPosRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPosRef.current = null;
  };

  return (
    <div className="bg-[#FFF9EB] border-2 border-[#3E3228] rounded-2xl p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#2D231B]">
          <PenTool className="w-4 h-4 text-[#2589D8]" />
          <span>手寫直式草稿紙</span>
          <span className="text-[#857262] font-normal math-num">
            （{equationHint}）
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {PEN_COLORS.map((c) => {
            const active = tool === 'pen' && penColor === c.color;
            return (
              <button
                key={c.id}
                type="button"
                aria-label={c.label}
                onClick={() => {
                  setTool('pen');
                  setPenColor(c.color);
                }}
                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-transform ${
                  active
                    ? 'border-[#2D231B] scale-110 bg-white'
                    : 'border-transparent hover:scale-105'
                }`}
              >
                <span
                  className="w-5 h-5 rounded-full block border border-[#2D231B]/40"
                  style={{ backgroundColor: c.color }}
                />
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setTool((prev) => (prev === 'eraser' ? 'pen' : 'eraser'))}
            className={`min-h-[36px] px-2.5 rounded-lg border-2 text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
              tool === 'eraser'
                ? 'bg-[#FFE49E] border-[#3E3228] text-[#2D231B]'
                : 'bg-white border-[#D6C6AE] text-[#6B5B4E] hover:border-[#3E3228]'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            橡皮擦
          </button>

          <button
            type="button"
            onClick={resetCanvas}
            className="min-h-[36px] px-2.5 rounded-lg bg-white border-2 border-[#D6C6AE] hover:border-[#3E3228] text-xs font-bold text-[#6B5B4E] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            清除
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={640}
        height={280}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-48 sm:h-56 rounded-xl border-2 border-[#D9CBB8] bg-[#FFFDF8] cursor-crosshair touch-none block"
      />
      <p className="text-[11px] text-[#7D6B5D] text-center">
        用手指、觸控筆或滑鼠在方格紙上列直式驗算，再點選數字鍵輸入答案
      </p>
    </div>
  );
}
