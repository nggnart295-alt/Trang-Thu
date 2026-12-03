import { useState } from "react";
import { ArrowRight, CheckCircle2, Receipt, AlertTriangle, Minus, Plus, Flame } from "lucide-react";
import { motion } from "motion/react";
import { FAMILY_CHARACTERS, type ChatMessage, type FatherContextInfo, type PlayerGender } from "../types/game";
import { CharacterAvatar } from "./CharacterAvatar";
import { MissionLayout } from "./MissionLayout";
import { MathTokenBar } from "./MathTokenBar";
import { ConfettiBurst } from "./GameEffects";
import {
  validateIsolation,
  validateSingleValueEquation,
  validateSubstitutionEquation,
  validateSystemPair,
} from "../utils/mathValidator";
import { soundFX } from "../utils/sound";

interface Mission1BakeryProps {
  playerGender: PlayerGender;
  messages: ChatMessage[];
  aiAvailable: boolean | null;
  hintsUsed: number;
  onAddMessage: (msg: ChatMessage) => void;
  onHintUsed: () => void;
  onComplete: (score: number, correctCount: number, attemptsCount: number) => void;
}

export function Mission1Bakery({
  playerGender,
  messages,
  aiAvailable,
  hintsUsed,
  onAddMessage,
  onHintUsed,
  onComplete,
}: Mission1BakeryProps) {
  const [step, setStep] = useState<number>(1);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [firstTryWrong, setFirstTryWrong] = useState<Record<number, boolean>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Interactive bakery tray sandbox
  const [sandboxA, setSandboxA] = useState(4);
  const [sandboxB, setSandboxB] = useState(6);

  const [varChoice, setVarChoice] = useState<string>("");
  const [eq1, setEq1] = useState("");
  const [eq2, setEq2] = useState("");
  const [activeEqField, setActiveEqField] = useState<1 | 2>(1);
  const [isoInput, setIsoInput] = useState("");
  const [isolatedVar, setIsolatedVar] = useState<"x" | "y">("x");
  const [subInput, setSubInput] = useState("");
  const [firstValInput, setFirstValInput] = useState("");
  const [secondValInput, setSecondValInput] = useState("");
  const [orderConfirmed, setOrderConfirmed] = useState(false);

  const remainingVar: "x" | "y" = isolatedVar === "x" ? "y" : "x";

  const stepTitles: Record<number, string> = {
    1: "Bước 1: Đặt ẩn và điều kiện",
    2: "Bước 2: Lập hệ phương trình",
    3: "Bước 3: Chọn phương trình để rút ẩn",
    4: "Bước 4: Thực hiện phép thế",
    5: `Bước 5: Giải phương trình tìm ${remainingVar}`,
    6: `Bước 6: Tìm ẩn ${isolatedVar} còn lại và xác nhận đơn`,
  };

  const currentAttemptText =
    step === 1
      ? varChoice
      : step === 2
      ? `${eq1} ; ${eq2}`
      : step === 3
      ? isoInput
      : step === 4
      ? subInput
      : step === 5
      ? firstValInput
      : secondValInput;

  const fatherContext: FatherContextInfo = {
    missionId: "mission1",
    missionTitle: "Màn 3 · Nhiệm vụ 1: Giải mã đơn hàng (Quầy bánh)",
    problemSummary:
      "Cửa hàng nhận đơn gồm 20 chiếc bánh thuộc hai loại. Bánh loại 1 giá 2 nghìn đồng, bánh loại 2 giá 3 nghìn đồng. Tổng số tiền là 50 nghìn đồng. Hệ phương trình: x + y = 20 và 2x + 3y = 50. Đáp án đúng: x = 10, y = 10.",
    currentStepTitle: stepTitles[step] || "Hoàn thành",
    currentStepDetail: `Học sinh đang làm ${stepTitles[step]}`,
    playerAttempt: currentAttemptText || "Chưa nhập",
    hintsUsedCount: hintsUsed,
  };

  function markSuccess(stepNum: number, msg: string) {
    soundFX.playSuccess();
    setCorrectCount((c) => c + 1);
    setStreak((s) => s + 1);
    setFeedback({ ok: true, text: msg });
    if (stepNum < 6) {
      setStep(stepNum + 1);
    } else {
      setSandboxA(10);
      setSandboxB(10);
      setOrderConfirmed(true);
    }
  }

  function markError(stepNum: number, msg: string) {
    soundFX.playError();
    setStreak(0);
    setFirstTryWrong((prev) => ({ ...prev, [stepNum]: true }));
    setFeedback({ ok: false, text: msg });
  }

  function handleCheckStep1() {
    setAttemptsCount((a) => a + 1);
    if (varChoice === "correct") {
      markSuccess(1, "Chuẩn rồi! x là số bánh loại 1, y là số bánh loại 2 (x, y ∈ N*, x < 20, y < 20).");
    } else {
      markError(1, "Con hãy chọn cách đặt ẩn biểu thị đúng số lượng bánh mỗi loại và điều kiện số nguyên dương nhé!");
    }
  }

  function handleCheckStep2() {
    setAttemptsCount((a) => a + 1);
    const res = validateSystemPair(eq1, eq2, "x + y = 20", "2x + 3y = 50");
    if (res.valid) {
      markSuccess(2, res.message);
    } else {
      markError(2, res.message);
    }
  }

  function handleCheckStep3() {
    setAttemptsCount((a) => a + 1);
    const res = validateIsolation(isoInput, 20);
    if (res.valid && res.detectedVar) {
      setIsolatedVar(res.detectedVar);
      markSuccess(3, `${res.message} Tiếp theo hãy thế vào phương trình 2x + 3y = 50 nhé!`);
    } else {
      markError(3, res.message);
    }
  }

  function handleCheckStep4() {
    setAttemptsCount((a) => a + 1);
    const res = validateSubstitutionEquation(
      subInput,
      isolatedVar,
      20,
      "2x + 3y = 50",
      2,
      3,
      50
    );
    if (res.valid) {
      markSuccess(4, res.message);
    } else {
      markError(4, res.message);
    }
  }

  function handleCheckStep5() {
    setAttemptsCount((a) => a + 1);
    const res = validateSingleValueEquation(firstValInput, remainingVar, 10);
    if (res.valid) {
      markSuccess(5, res.message);
    } else {
      markError(5, res.message);
    }
  }

  function handleCheckStep6() {
    setAttemptsCount((a) => a + 1);
    const res = validateSingleValueEquation(secondValInput, isolatedVar, 10);
    if (res.valid) {
      markSuccess(6, "Xuất sắc! Đơn hàng bánh ngọt đã được giải mã chính xác: 10 bánh loại 1 và 10 bánh loại 2!");
    } else {
      markError(6, res.message);
    }
  }

  function computeFinalScore() {
    const firstTryBonuses = [1, 2, 3, 4, 5, 6].filter((s) => !firstTryWrong[s]).length;
    const base = 110 + firstTryBonuses * 7;
    const hintPenalty = hintsUsed * 10;
    return Math.max(90, Math.min(150, base - hintPenalty));
  }

  const trayCount = sandboxA + sandboxB;
  const trayMoney = sandboxA * 2 + sandboxB * 3;

  return (
    <MissionLayout
      fatherContext={fatherContext}
      playerGender={playerGender}
      messages={messages}
      aiAvailable={aiAvailable}
      onAddMessage={onAddMessage}
      onHintUsed={onHintUsed}
      quickPrompts={[
        "Con chưa biết lập phương trình thứ 2 thế nào",
        "Kiểm tra giúp con bước rút ẩn",
        "Tại sao con giải ra số âm?",
      ]}
    >
      <ConfettiBurst trigger={orderConfirmed} />
      <div className="space-y-5">
        {/* Problem Brief Card */}
        <div className="rounded-2xl border border-[#E2D2BC] bg-[#FFFDF9] p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <CharacterAvatar character={FAMILY_CHARACTERS.father} size="md" highlight />
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#B45309]">
                  Màn 3 · Nhiệm vụ 1 · Quầy bánh · +150 điểm tối đa
                </span>
                {streak >= 2 && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-700">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    Chuỗi đúng {streak} bước!
                  </span>
                )}
              </div>
              <h1 className="mt-0.5 font-display text-xl font-extrabold text-[#3E2414]">
                Giải mã đơn hàng bánh ngọt
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#3D2B1F]">
                Bố: “Cửa hàng nhận đơn gồm <strong>20 chiếc bánh</strong> thuộc hai loại. Bánh loại thứ nhất có giá <strong>2 nghìn đồng</strong>, bánh loại thứ hai có giá <strong>3 nghìn đồng</strong>. Tổng số tiền của đơn hàng là <strong>50 nghìn đồng</strong>. Con hãy giúp bố tìm số bánh mỗi loại nhé!”
              </p>
            </div>
          </div>

          {/* Interactive 2D Bakery Counter Visualizer */}
          <div className="mt-4 rounded-xl border border-[#E7C9A6] bg-[#FEF6EB] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#5C3D2E]">
              <span>Khay bánh thử nghiệm (thử xếp bánh xem số tiền thay đổi thế nào!)</span>
              <span className="math-expr tabular-nums">
                Tổng: {trayCount}/20 chiếc · {trayMoney}/50 nghìn đồng
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg border border-[#E5D3BC] bg-white px-3 py-2">
                <div>
                  <div className="text-xs font-bold text-[#3E2414]">Bánh loại 1 (2k)</div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {Array.from({ length: Math.min(sandboxA, 12) }).map((_, i) => (
                      <span key={i} className="inline-block h-2.5 w-2.5 rounded-full bg-amber-500" />
                    ))}
                    {sandboxA > 12 && <span className="text-[10px] font-bold">+{sandboxA - 12}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={orderConfirmed || sandboxA <= 0}
                    onClick={() => {
                      soundFX.playClick();
                      setSandboxA((v) => Math.max(0, v - 1));
                    }}
                    aria-label="Giảm bánh loại 1"
                    className="rounded-lg border border-[#DFCEB8] bg-[#FAF4EA] p-1.5 hover:bg-[#EFE2CE] disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="math-expr w-6 text-center text-sm font-bold tabular-nums">{sandboxA}</span>
                  <button
                    type="button"
                    disabled={orderConfirmed || sandboxA >= 20}
                    onClick={() => {
                      soundFX.playClick();
                      setSandboxA((v) => Math.min(20, v + 1));
                    }}
                    aria-label="Tăng bánh loại 1"
                    className="rounded-lg border border-[#DFCEB8] bg-[#FAF4EA] p-1.5 hover:bg-[#EFE2CE] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-[#E5D3BC] bg-white px-3 py-2">
                <div>
                  <div className="text-xs font-bold text-[#3E2414]">Bánh loại 2 (3k)</div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {Array.from({ length: Math.min(sandboxB, 12) }).map((_, i) => (
                      <span key={i} className="inline-block h-2.5 w-2.5 rounded-sm bg-orange-600" />
                    ))}
                    {sandboxB > 12 && <span className="text-[10px] font-bold">+{sandboxB - 12}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={orderConfirmed || sandboxB <= 0}
                    onClick={() => {
                      soundFX.playClick();
                      setSandboxB((v) => Math.max(0, v - 1));
                    }}
                    aria-label="Giảm bánh loại 2"
                    className="rounded-lg border border-[#DFCEB8] bg-[#FAF4EA] p-1.5 hover:bg-[#EFE2CE] disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="math-expr w-6 text-center text-sm font-bold tabular-nums">{sandboxB}</span>
                  <button
                    type="button"
                    disabled={orderConfirmed || sandboxB >= 20}
                    onClick={() => {
                      soundFX.playClick();
                      setSandboxB((v) => Math.min(20, v + 1));
                    }}
                    aria-label="Tăng bánh loại 2"
                    className="rounded-lg border border-[#DFCEB8] bg-[#FAF4EA] p-1.5 hover:bg-[#EFE2CE] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Step Progress Strip */}
        <div className="rounded-2xl border border-[#E2D2BC] bg-[#FFFDF9] p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#6B5340] tabular-nums">
            <span>Giải từng bước bằng phương pháp thế</span>
            <span>Bước {orderConfirmed ? 6 : step}/6</span>
          </div>
          <div className="mt-2 grid grid-cols-6 gap-1.5">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className={`h-2 rounded-full transition-colors ${
                  orderConfirmed || idx < step
                    ? "bg-[#2E7D5B]"
                    : idx === step
                    ? "bg-[#D97706]"
                    : "bg-[#E9DCC9]"
                }`}
              />
            ))}
          </div>

          {step > 1 && (
            <div className="mt-4 space-y-1 rounded-xl border border-[#E5D8C5] bg-[#FAF4EA]/70 p-3.5 text-xs text-[#4A2E1B]">
              <div className="font-bold">Các bước con đã giải đúng:</div>
              {step > 1 && <div>• Đặt ẩn: x là số bánh loại 1, y là số bánh loại 2 (x, y ∈ N*)</div>}
              {step > 2 && <div className="math-expr">• Hệ phương trình: x + y = 20 và 2x + 3y = 50</div>}
              {step > 3 && <div className="math-expr">• Rút ẩn: {isolatedVar} = 20 - {remainingVar}</div>}
              {step > 4 && (
                <div className="math-expr">
                  • Phép thế:{" "}
                  {isolatedVar === "x" ? "2(20 - y) + 3y = 50" : "2x + 3(20 - x) = 50"}
                </div>
              )}
              {step > 5 && <div className="math-expr">• Tìm được: {remainingVar} = 10</div>}
              {orderConfirmed && <div className="math-expr">• Tìm được: {isolatedVar} = 10</div>}
            </div>
          )}

          {!orderConfirmed ? (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-5 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-[#3E2414]">
                {stepTitles[step]}
              </h2>

              {step === 1 && (
                <div className="space-y-2.5">
                  <p className="text-sm text-[#5A4332]">
                    Chọn cách gọi ẩn và điều kiện chính xác nhất cho bài toán:
                  </p>
                  {[
                    {
                      id: "wrong1",
                      label: "Gọi x là giá tiền bánh loại 1, y là giá tiền bánh loại 2 (x, y > 0).",
                    },
                    {
                      id: "correct",
                      label: "Gọi x là số bánh loại 1, y là số bánh loại 2 (x, y ∈ N* ; x, y < 20).",
                    },
                    {
                      id: "wrong2",
                      label: "Gọi x là tổng số tiền, y là tổng số bánh (x, y ∈ R).",
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        setVarChoice(opt.id);
                      }}
                      className={`w-full rounded-xl border-2 p-3.5 text-left text-sm font-medium transition-colors ${
                        varChoice === opt.id
                          ? "border-amber-600 bg-amber-50/70 text-[#2C1E16]"
                          : "border-[#E4D5C1] bg-white hover:border-[#CBB499]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={!varChoice}
                    onClick={handleCheckStep1}
                    className="mt-2 rounded-xl bg-[#D97706] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#B45309] disabled:bg-stone-300 min-h-[44px]"
                  >
                    Kiểm tra Bước 1
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <p className="text-sm text-[#5A4332]">
                    Nhập hoặc chạm ghép 2 phương trình biểu diễn <strong>tổng số bánh (20)</strong> và{" "}
                    <strong>tổng số tiền (50 nghìn đồng)</strong>:
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="m1-eq1" className="block text-xs font-bold text-[#4A2E1B]">
                        Phương trình 1 (Tổng số bánh)
                      </label>
                      <input
                        id="m1-eq1"
                        type="text"
                        value={eq1}
                        onFocus={() => setActiveEqField(1)}
                        onChange={(e) => setEq1(e.target.value)}
                        placeholder="Ví dụ: x + y = 20"
                        className="math-expr mt-1 w-full rounded-xl border border-[#D4BFA5] bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-amber-600 focus:outline-none min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="m1-eq2" className="block text-xs font-bold text-[#4A2E1B]">
                        Phương trình 2 (Tổng số tiền)
                      </label>
                      <input
                        id="m1-eq2"
                        type="text"
                        value={eq2}
                        onFocus={() => setActiveEqField(2)}
                        onChange={(e) => setEq2(e.target.value)}
                        placeholder="Ví dụ: 2x + 3y = 50"
                        className="math-expr mt-1 w-full rounded-xl border border-[#D4BFA5] bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-amber-600 focus:outline-none min-h-[44px]"
                      />
                    </div>
                  </div>
                  <MathTokenBar
                    tokens={["x", "y", "+", "-", "=", "2", "3", "20", "50"]}
                    onInsert={(tok) => {
                      const spacer = tok === "+" || tok === "-" || tok === "=" ? ` ${tok} ` : tok;
                      if (activeEqField === 1) setEq1((p) => (p + spacer).replace(/\s+/g, " ").trimStart());
                      else setEq2((p) => (p + spacer).replace(/\s+/g, " ").trimStart());
                    }}
                    onClear={() => (activeEqField === 1 ? setEq1("") : setEq2(""))}
                  />
                  <button
                    type="button"
                    onClick={handleCheckStep2}
                    className="rounded-xl bg-[#D97706] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#B45309] min-h-[44px]"
                  >
                    Kiểm tra Hệ phương trình
                  </button>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  <p className="text-sm text-[#5A4332]">
                    Từ phương trình <span className="math-expr font-bold">x + y = 20</span>, con hãy rút ẩn <span className="math-expr font-bold">x</span> theo <span className="math-expr font-bold">y</span> (hoặc rút <span className="math-expr font-bold">y</span> theo <span className="math-expr font-bold">x</span>):
                  </p>
                  <input
                    type="text"
                    value={isoInput}
                    onChange={(e) => setIsoInput(e.target.value)}
                    placeholder="Ví dụ: x = 20 - y"
                    className="math-expr w-full rounded-xl border border-[#D4BFA5] bg-white px-4 py-3 text-base font-semibold focus:border-amber-600 focus:outline-none min-h-[46px]"
                  />
                  <MathTokenBar
                    tokens={["x", "y", "=", "20", "-", "+"]}
                    onInsert={(tok) => setIsoInput((p) => (p + (tok === "=" || tok === "-" || tok === "+" ? ` ${tok} ` : tok)).trimStart())}
                    onClear={() => setIsoInput("")}
                  />
                  <button
                    type="button"
                    onClick={handleCheckStep3}
                    className="rounded-xl bg-[#D97706] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#B45309] min-h-[44px]"
                  >
                    Kiểm tra phép rút ẩn
                  </button>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-3">
                  <p className="text-sm text-[#5A4332]">
                    Thế <span className="math-expr font-bold">{isolatedVar} = 20 - {remainingVar}</span> vào phương trình thứ hai{" "}
                    <span className="math-expr font-bold">2x + 3y = 50</span>:
                  </p>
                  <input
                    type="text"
                    value={subInput}
                    onChange={(e) => setSubInput(e.target.value)}
                    placeholder={
                      isolatedVar === "x"
                        ? "Ví dụ: 2(20 - y) + 3y = 50"
                        : "Ví dụ: 2x + 3(20 - x) = 50"
                    }
                    className="math-expr w-full rounded-xl border border-[#D4BFA5] bg-white px-4 py-3 text-base font-semibold focus:border-amber-600 focus:outline-none min-h-[46px]"
                  />
                  <MathTokenBar
                    tokens={["2", "3", "x", "y", "(", ")", "+", "-", "=", "20", "50"]}
                    onInsert={(tok) => setSubInput((p) => p + tok)}
                    onClear={() => setSubInput("")}
                  />
                  <button
                    type="button"
                    onClick={handleCheckStep4}
                    className="rounded-xl bg-[#D97706] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#B45309] min-h-[44px]"
                  >
                    Kiểm tra phép thế
                  </button>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-3">
                  <p className="text-sm text-[#5A4332]">
                    Từ phương trình{" "}
                    <span className="math-expr font-bold">
                      {isolatedVar === "x" ? "2(20 - y) + 3y = 50" : "2x + 3(20 - x) = 50"}
                    </span>
                    , con hãy giải ra giá trị của <span className="math-expr font-bold">{remainingVar}</span>:
                  </p>
                  <input
                    type="text"
                    value={firstValInput}
                    onChange={(e) => setFirstValInput(e.target.value)}
                    placeholder={`Ví dụ: ${remainingVar} = ... hoặc nhập số`}
                    className="math-expr w-full rounded-xl border border-[#D4BFA5] bg-white px-4 py-3 text-base font-semibold focus:border-amber-600 focus:outline-none min-h-[46px]"
                  />
                  <button
                    type="button"
                    onClick={handleCheckStep5}
                    className="rounded-xl bg-[#D97706] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#B45309] min-h-[44px]"
                  >
                    Kiểm tra giá trị {remainingVar}
                  </button>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-3">
                  <p className="text-sm text-[#5A4332]">
                    Thay <span className="math-expr font-bold">{remainingVar} = 10</span> vào biểu thức{" "}
                    <span className="math-expr font-bold">{isolatedVar} = 20 - {remainingVar}</span> để tìm <span className="math-expr font-bold">{isolatedVar}</span>:
                  </p>
                  <input
                    type="text"
                    value={secondValInput}
                    onChange={(e) => setSecondValInput(e.target.value)}
                    placeholder={`Nhập giá trị ${isolatedVar}`}
                    className="math-expr w-full rounded-xl border border-[#D4BFA5] bg-white px-4 py-3 text-base font-semibold focus:border-amber-600 focus:outline-none min-h-[46px]"
                  />
                  <button
                    type="button"
                    onClick={handleCheckStep6}
                    className="rounded-xl bg-[#D97706] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#B45309] min-h-[44px]"
                  >
                    Xác nhận kết quả cuối cùng
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-5 rounded-2xl border-2 border-emerald-600 bg-emerald-50/70 p-5 space-y-4"
            >
              <div className="flex items-center gap-3">
                <Receipt className="h-7 w-7 text-emerald-700" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-lg font-extrabold text-emerald-900">
                    Đơn hàng Quầy bánh đã được xác nhận!
                  </h3>
                  <p className="text-xs text-emerald-800">
                    Kiểm tra lại: 10 + 10 = 20 chiếc · 2×10 + 3×10 = 50 nghìn đồng (Chính xác!)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-white p-4 border border-emerald-200 tabular-nums">
                <div>
                  <div className="text-xs text-[#6B5340]">Bánh loại 1 (2 nghìn)</div>
                  <div className="font-display text-xl font-bold text-[#2C1E16]">10 chiếc</div>
                </div>
                <div>
                  <div className="text-xs text-[#6B5340]">Bánh loại 2 (3 nghìn)</div>
                  <div className="font-display text-xl font-bold text-[#2C1E16]">10 chiếc</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.playUnlock();
                  onComplete(computeFinalScore(), correctCount, attemptsCount);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2E7D5B] px-6 py-3 font-display text-sm font-bold text-white hover:bg-[#236347] min-h-[44px]"
              >
                Mở khóa Kho nguyên liệu (Nhiệm vụ 2)
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>
          )}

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
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}
        </div>
      </div>
    </MissionLayout>
  );
}
