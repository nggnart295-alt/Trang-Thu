import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, CheckCircle2, GripVertical, HelpCircle, RotateCcw } from "lucide-react";
import { FAMILY_CHARACTERS, type ChatMessage, type FatherContextInfo, type PlayerGender } from "../types/game";
import { CharacterAvatar } from "./CharacterAvatar";
import { MissionLayout } from "./MissionLayout";
import { soundFX } from "../utils/sound";

interface KnowledgeMissionProps {
  playerGender: PlayerGender;
  messages: ChatMessage[];
  aiAvailable: boolean | null;
  hintsUsed: number;
  onAddMessage: (msg: ChatMessage) => void;
  onHintUsed: () => void;
  onComplete: (score: number, correctCount: number, attemptsCount: number) => void;
}

interface KnowledgeCardData {
  stepOrder: number;
  title: string;
  shortRule: string;
  explanation: string;
  example: string;
}

const KNOWLEDGE_CARDS: KnowledgeCardData[] = [
  {
    stepOrder: 1,
    title: "Thẻ 1 · Rút một ẩn",
    shortRule: "Rút một ẩn theo ẩn còn lại từ một phương trình của hệ.",
    explanation:
      "Chọn phương trình có hệ số đơn giản (ưu tiên hệ số 1 hoặc -1) rồi chuyển các hạng tử khác sang vế phải để biểu diễn một ẩn theo ẩn kia.",
    example: "Từ x + y = 20 ⇒ rút được x = 20 - y (chú ý đổi dấu khi chuyển vế!).",
  },
  {
    stepOrder: 2,
    title: "Thẻ 2 · Thực hiện phép thế",
    shortRule: "Thế biểu thức vừa tìm được vào phương trình còn lại để được phương trình một ẩn.",
    explanation:
      "Thay biểu thức ở bước 1 vào đúng vị trí của ẩn đó trong phương trình thứ hai (nhớ đặt trong ngoặc đơn). Không thế ngược lại vào chính phương trình vừa rút.",
    example: "Thế x = 20 - y vào 2x + 3y = 50 ⇒ 2(20 - y) + 3y = 50.",
  },
  {
    stepOrder: 3,
    title: "Thẻ 3 · Giải phương trình một ẩn",
    shortRule: "Giải phương trình một ẩn vừa nhận được.",
    explanation:
      "Nhân phá ngoặc cẩn thận, thu gọn các hạng tử cùng loại rồi chia hai vế để tìm giá trị của ẩn còn lại.",
    example: "40 - 2y + 3y = 50 ⇒ y = 10.",
  },
  {
    stepOrder: 4,
    title: "Thẻ 4 · Tìm ẩn còn lại & Kết luận",
    shortRule:
      "Thay giá trị vừa tìm được vào biểu thức ở bước 1 để tìm ẩn còn lại và kết luận nghiệm của hệ.",
    explanation:
      "Thay số vừa tìm vào biểu thức rút ẩn ở bước 1 để tính nốt ẩn kia. Kiểm tra điều kiện thực tế (nếu có) trước khi kết luận.",
    example: "Thay y = 10 vào x = 20 - y ⇒ x = 10. Vậy hệ có nghiệm (x; y) = (10; 10).",
  },
];

const INITIAL_SHUFFLED_ORDER = [2, 4, 1, 3];

export function KnowledgeMission({
  playerGender,
  messages,
  aiAvailable,
  hintsUsed,
  onAddMessage,
  onHintUsed,
  onComplete,
}: KnowledgeMissionProps) {
  const [expandedCard, setExpandedCard] = useState<number>(1);
  const [stepOrderList, setStepOrderList] = useState<number[]>(INITIAL_SHUFFLED_ORDER);
  const [draggedStep, setDraggedStep] = useState<number | null>(null);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [completed, setCompleted] = useState(false);

  const fatherContext: FatherContextInfo = {
    missionId: "knowledge",
    missionTitle: "Màn 2 · Ôn kiến thức: Chiếc chìa khóa của Bố",
    problemSummary:
      "Ôn lại 4 bước giải hệ phương trình bậc nhất hai ẩn bằng phương pháp thế và sắp xếp 4 thẻ bước giải đúng thứ tự.",
    currentStepTitle: completed
      ? "Đã hoàn thành sắp xếp 4 bước"
      : "Đọc 4 thẻ kiến thức & sắp xếp đúng thứ tự",
    currentStepDetail: `Thứ tự hiện tại của học sinh: [${stepOrderList.join(", ")}]`,
    playerAttempt: `Thứ tự đang xếp: ${stepOrderList.join(" -> ")}`,
    hintsUsedCount: hintsUsed,
  };

  function swapItems(idxA: number, idxB: number) {
    if (idxB < 0 || idxB >= stepOrderList.length || completed) return;
    soundFX.playClick();
    setStepOrderList((prev) => {
      const next = [...prev];
      const temp = next[idxA];
      next[idxA] = next[idxB];
      next[idxB] = temp;
      return next;
    });
    setFeedback(null);
  }

  function handleDropOn(targetStep: number) {
    if (draggedStep === null || draggedStep === targetStep || completed) return;
    const fromIdx = stepOrderList.indexOf(draggedStep);
    const toIdx = stepOrderList.indexOf(targetStep);
    if (fromIdx === -1 || toIdx === -1) return;
    soundFX.playClick();
    setStepOrderList((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setDraggedStep(null);
    setFeedback(null);
  }

  function checkOrder() {
    const nextAttempts = attemptsCount + 1;
    setAttemptsCount(nextAttempts);

    const isExact = stepOrderList.every((val, idx) => val === idx + 1);
    if (isExact) {
      soundFX.playSuccess();
      setCompleted(true);
      setFeedback({
        ok: true,
        text: "Hoàn hảo! Con đã nắm vững quy trình 4 bước giải hệ phương trình bằng phương pháp thế. Quầy bánh (Nhiệm vụ 1) đã được mở khóa!",
      });
    } else {
      soundFX.playError();
      const firstWrongIdx = stepOrderList.findIndex((val, idx) => val !== idx + 1);
      setFeedback({
        ok: false,
        text: `Vị trí số ${firstWrongIdx + 1} chưa đúng rồi! Hãy suy nghĩ xem bước đầu tiên ta phải rút ẩn hay thế ngay nhé. Con thử đổi lại xem!`,
      });
    }
  }

  function computeScore() {
    const base = 100;
    const attemptPenalty = Math.max(0, (attemptsCount - 1) * 10);
    const hintPenalty = hintsUsed * 10;
    return Math.max(60, base - attemptPenalty - hintPenalty);
  }

  return (
    <MissionLayout
      fatherContext={fatherContext}
      playerGender={playerGender}
      messages={messages}
      aiAvailable={aiAvailable}
      onAddMessage={onAddMessage}
      onHintUsed={onHintUsed}
      quickPrompts={[
        "Tại sao phải thế vào phương trình còn lại?",
        "Nên chọn phương trình nào để rút ẩn?",
        "Gợi ý giúp con thứ tự 4 bước",
      ]}
    >
      <div className="space-y-6">
        {/* Father's intro banner */}
        <div className="rounded-2xl border border-[#E2D2BC] bg-[#FFFDF9] p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <CharacterAvatar character={FAMILY_CHARACTERS.father} size="md" highlight />
            <div>
              <div className="text-xs font-bold text-[#0369A1]">
                Màn 2 · Góc học tập · +100 điểm tối đa
              </div>
              <h1 className="mt-0.5 font-display text-xl font-extrabold text-[#3E2414] sm:text-2xl">
                Ôn kiến thức – Chiếc chìa khóa của Bố
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#4F3B2B]">
                Bố: “Trước khi bắt đầu, con hãy cùng bố ôn lại cách giải hệ phương trình bằng phương pháp thế nhé!”
              </p>
            </div>
          </div>
        </div>

        {/* 4 Interactive Knowledge Cards */}
        <div className="rounded-2xl border border-[#E2D2BC] bg-[#FFFDF9] p-5 shadow-sm">
          <h2 className="font-display text-lg font-bold text-[#3E2414]">
            Phần 1 · Nhấn vào từng thẻ kiến thức để xem ví dụ
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {KNOWLEDGE_CARDS.map((card) => {
              const isOpen = expandedCard === card.stepOrder;
              return (
                <button
                  key={card.stepOrder}
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setExpandedCard(card.stepOrder);
                  }}
                  className={`rounded-xl border-2 p-4 text-left transition-all ${
                    isOpen
                      ? "border-[#0369A1] bg-[#EFF7FC] shadow-sm"
                      : "border-[#E4D5C1] bg-white hover:border-[#B5CBE0]"
                  }`}
                >
                  <div className="font-display text-sm font-bold text-[#0369A1]">
                    {card.title}
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[#2C1E16]">
                    {card.shortRule}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Expanded Card Detail */}
          {(() => {
            const active = KNOWLEDGE_CARDS.find((c) => c.stepOrder === expandedCard)!;
            return (
              <div className="mt-4 rounded-xl border border-[#C6DCEB] bg-[#F5FAFD] p-4">
                <div className="text-xs font-bold uppercase tracking-wide text-[#0369A1]">
                  Chi tiết {active.title}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2C1E16]">
                  {active.explanation}
                </p>
                <div className="mt-2.5 rounded-lg border border-[#DCEAF4] bg-white px-3.5 py-2 text-xs text-[#3E2414]">
                  <span className="font-bold">Ví dụ: </span>
                  <span className="math-expr font-semibold">{active.example}</span>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Interactive Drag-and-Drop + Button Ordering Puzzle */}
        <div className="rounded-2xl border border-[#E2D2BC] bg-[#FFFDF9] p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#3E2414]">
                Phần 2 · Sắp xếp 4 bước giải theo đúng thứ tự
              </h2>
              <p className="mt-0.5 text-xs text-[#6B5340]">
                Kéo thả các thẻ hoặc dùng nút mũi tên Lên / Xuống để đặt đúng từ Bước 1 đến Bước 4.
              </p>
            </div>

            {!completed && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setStepOrderList(INITIAL_SHUFFLED_ORDER);
                  setFeedback(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DFCEB8] bg-white px-3 py-1.5 text-xs font-semibold text-[#5A4332] hover:bg-[#FAF4EA]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Xếp lại
              </button>
            )}
          </div>

          <div className="mt-4 space-y-2.5">
            {stepOrderList.map((stepNum, idx) => {
              const card = KNOWLEDGE_CARDS.find((c) => c.stepOrder === stepNum)!;
              return (
                <div
                  key={stepNum}
                  draggable={!completed}
                  onDragStart={() => setDraggedStep(stepNum)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropOn(stepNum)}
                  className={`flex items-center justify-between gap-3 rounded-xl border-2 p-3.5 transition-all ${
                    completed
                      ? "border-emerald-600/60 bg-emerald-50/50"
                      : draggedStep === stepNum
                      ? "border-amber-500 bg-amber-50 opacity-75"
                      : "border-[#E4D5C1] bg-white hover:border-[#CBB499] cursor-grab active:cursor-grabbing"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <GripVertical className="h-5 w-5 shrink-0 text-[#9C8774]" aria-hidden="true" />
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#4A2E1B] font-display text-xs font-bold text-white tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-[#2C1E16]">
                      {card.shortRule}
                    </span>
                  </div>

                  {!completed && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => swapItems(idx, idx - 1)}
                        aria-label={`Đưa thẻ lên vị trí ${idx}`}
                        className="rounded-lg border border-[#DFCEB8] bg-[#FAF4EA] p-2 text-[#4A2E1B] hover:bg-[#EFE2CE] disabled:opacity-35 min-h-[36px] min-w-[36px] flex items-center justify-center"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === stepOrderList.length - 1}
                        onClick={() => swapItems(idx, idx + 1)}
                        aria-label={`Đưa thẻ xuống vị trí ${idx + 2}`}
                        className="rounded-lg border border-[#DFCEB8] bg-[#FAF4EA] p-2 text-[#4A2E1B] hover:bg-[#EFE2CE] disabled:opacity-35 min-h-[36px] min-w-[36px] flex items-center justify-center"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {feedback && (
            <div
              className={`mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-sm font-medium ${
                feedback.ok
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-rose-300 bg-rose-50 text-rose-900"
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
              ) : (
                <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE3D2] pt-4">
            {!completed ? (
              <button
                type="button"
                onClick={checkOrder}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-6 py-3 font-display text-sm font-bold text-white hover:bg-[#B45309] min-h-[44px]"
              >
                KIỂM TRA THỨ TỰ
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundFX.playUnlock();
                  onComplete(computeScore(), 1, attemptsCount || 1);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2E7D5B] px-6 py-3 font-display text-sm font-bold text-white hover:bg-[#236347] min-h-[44px]"
              >
                Mở khóa Quầy bánh (Nhiệm vụ 1)
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </MissionLayout>
  );
}
