import { Volume2, VolumeX, X } from "lucide-react";
import { soundFX } from "../utils/sound";

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function GuideModal({ open, onClose }: GuideModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C1E16]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#DFCEB8] bg-[#FFFDF9] p-6 shadow-xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#EFE3D2] pb-4">
          <div>
            <h2 id="guide-modal-title" className="font-display text-2xl font-bold text-[#4A2E1B]">
              Hướng dẫn chơi Biệt Đội Giải Mã
            </h2>
            <p className="mt-1 text-sm text-[#6B5340]">
              Cùng gia đình chuẩn bị đơn hàng Ngày hội ẩm thực bằng phương pháp thế (Toán 9)
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            aria-label="Đóng hướng dẫn"
            className="rounded-xl p-2 text-[#6B5340] hover:bg-[#F5EBD9] min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-[#3D2B1F]">
          <section>
            <h3 className="font-display text-base font-bold text-[#4A2E1B]">
              1. Lộ trình 6 chặng khám phá
            </h3>
            <p className="mt-1.5 text-[#5A4332]">
              Con bắt đầu từ <strong>Khu vực gia đình</strong> để làm quen, sau đó mở khóa lần lượt{" "}
              <strong>Góc học tập</strong> (ôn 4 bước phương pháp thế), <strong>Quầy bánh</strong>,{" "}
              <strong>Kho nguyên liệu</strong>, <strong>Quầy đóng gói</strong> và cuối cùng là{" "}
              <strong>Lễ tổng kết nhận huy hiệu</strong> cùng Bà.
            </p>
          </section>

          <section>
            <h3 className="font-display text-base font-bold text-[#4A2E1B]">
              2. Quy trình 4 bước giải hệ bằng phương pháp thế
            </h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[#5A4332]">
              <li>
                <strong>Rút ẩn:</strong> Từ một phương trình (thường chọn phương trình có hệ số 1), biểu diễn một ẩn theo ẩn còn lại (ví dụ <span className="math-expr font-semibold text-[#2C1E16]">x = 20 - y</span>).
              </li>
              <li>
                <strong>Thế:</strong> Thay biểu thức vừa rút vào <em>phương trình còn lại</em> để được phương trình một ẩn.
              </li>
              <li>
                <strong>Giải phương trình một ẩn:</strong> Nhân phá ngoặc, thu gọn và tìm giá trị của ẩn đầu tiên.
              </li>
              <li>
                <strong>Thay ngược &amp; Kết luận:</strong> Thay giá trị vừa tìm vào biểu thức ở bước 1 để tìm ẩn còn lại và đối chiếu điều kiện thực tế (số lượng nguyên dương).
              </li>
            </ol>
          </section>

          <section>
            <h3 className="font-display text-base font-bold text-[#4A2E1B]">
              3. Đồng hành cùng Bố AI &amp; Hệ thống điểm
            </h3>
            <p className="mt-1.5 text-[#5A4332]">
              Ở mỗi nhiệm vụ, con có thể nhắn tin hỏi trực tiếp <strong>Bố AI</strong> (góc bên phải hoặc nút <em>Hỏi Bố AI</em> trên điện thoại). Bố sẽ gợi mở từng bước thay vì làm thay. Trả lời đúng ngay lần đầu được thưởng điểm cao nhất; khi dùng gợi ý vẫn nhận đủ điểm hoàn thành nhiệm vụ.
            </p>
          </section>
        </div>

        <div className="mt-6 flex justify-end border-t border-[#EFE3D2] pt-4">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            className="rounded-xl bg-[#4A2E1B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3A2314] min-h-[44px]"
          >
            Đã hiểu, tiếp tục chơi
          </button>
        </div>
      </div>
    </div>
  );
}

interface SoundModalProps {
  open: boolean;
  soundEnabled: boolean;
  volume: number;
  onToggleSound: (enabled: boolean) => void;
  onChangeVolume: (vol: number) => void;
  onClose: () => void;
}

export function SoundSettingsModal({
  open,
  soundEnabled,
  volume,
  onToggleSound,
  onChangeVolume,
  onClose,
}: SoundModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C1E16]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sound-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#DFCEB8] bg-[#FFFDF9] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#EFE3D2] pb-3">
          <h2 id="sound-modal-title" className="font-display text-xl font-bold text-[#4A2E1B]">
            Cài đặt âm thanh
          </h2>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            aria-label="Đóng cài đặt âm thanh"
            className="rounded-xl p-2 text-[#6B5340] hover:bg-[#F5EBD9] min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E8DAC6] bg-[#FAF4EA] p-4">
            <div className="flex items-center gap-3">
              {soundEnabled ? (
                <Volume2 className="h-5 w-5 text-emerald-700" />
              ) : (
                <VolumeX className="h-5 w-5 text-stone-400" />
              )}
              <div>
                <div className="text-sm font-bold text-[#2C1E16]">Hiệu ứng âm thanh</div>
                <div className="text-xs text-[#6B5340]">
                  {soundEnabled ? "Đang bật tiếng phản hồi & hoàn thành" : "Đang tắt toàn bộ âm thanh"}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggleSound(!soundEnabled)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors min-h-[40px] ${
                soundEnabled
                  ? "bg-emerald-700 text-white hover:bg-emerald-800"
                  : "bg-stone-200 text-stone-700 hover:bg-stone-300"
              }`}
            >
              {soundEnabled ? "Đang bật" : "Đang tắt"}
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm font-semibold text-[#4A2E1B]">
              <label htmlFor="sound-volume-slider">Âm lượng hiệu ứng</label>
              <span className="tabular-nums">{Math.round(volume * 100)}%</span>
            </div>
            <input
              id="sound-volume-slider"
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              disabled={!soundEnabled}
              onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
              className="mt-2 w-full accent-amber-600 disabled:opacity-40"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={!soundEnabled}
              onClick={() => soundFX.playSuccess()}
              className="rounded-xl border border-[#D4BFA5] bg-white px-4 py-2.5 text-xs font-semibold text-[#4A2E1B] hover:bg-[#FAF4EA] disabled:opacity-40 min-h-[44px]"
            >
              Nghe thử âm thanh
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onClose();
              }}
              className="rounded-xl bg-[#4A2E1B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3A2314] min-h-[44px]"
            >
              Xong
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
