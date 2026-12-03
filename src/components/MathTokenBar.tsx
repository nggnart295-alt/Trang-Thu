import { Delete } from "lucide-react";
import { soundFX } from "../utils/sound";

interface MathTokenBarProps {
  tokens: string[];
  onInsert: (token: string) => void;
  onClear?: () => void;
  disabled?: boolean;
}

export function MathTokenBar({
  tokens,
  onInsert,
  onClear,
  disabled = false,
}: MathTokenBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-1">
      <span className="text-[11px] font-bold text-[#7A5B43] mr-1">Chạm ghép nhanh:</span>
      {tokens.map((tok) => (
        <button
          key={tok}
          type="button"
          disabled={disabled}
          onClick={() => {
            soundFX.playClick();
            onInsert(tok);
          }}
          className="math-expr rounded-lg border border-[#D9C5AD] bg-[#FFF8EB] px-2.5 py-1 text-xs font-bold text-[#4A2E1B] shadow-2xs transition-transform hover:border-amber-600 hover:bg-amber-100 active:scale-95 disabled:opacity-40 min-h-[32px]"
        >
          {tok}
        </button>
      ))}
      {onClear && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            soundFX.playClick();
            onClear();
          }}
          title="Xóa ô đang nhập"
          className="inline-flex items-center gap-1 rounded-lg border border-[#DFCEB8] bg-white px-2.5 py-1 text-xs font-semibold text-[#6B5340] hover:bg-rose-50 hover:text-rose-700 min-h-[32px]"
        >
          <Delete className="h-3.5 w-3.5" aria-hidden="true" />
          Xóa
        </button>
      )}
    </div>
  );
}
