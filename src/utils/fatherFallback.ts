import type { FatherContextInfo } from "../types/game";

export function buildFatherFallbackReply(
  userMessage: string,
  ctx: FatherContextInfo
): string {
  const lower = userMessage.toLowerCase();

  // Catch common transposition error mentioned in chat
  if (lower.includes("20 + y") || lower.includes("20+y") || lower.includes("15 + y") || lower.includes("30 + y")) {
    return "Con thử kiểm tra lại phép chuyển vế nhé. Khi chuyển +y sang vế phải, dấu của y sẽ đổi thành -y. Con thử viết lại lần nữa xem nào!";
  }

  if (lower.includes("tại sao") && lower.includes("thế")) {
    return "Vì khi đã biểu diễn được một ẩn theo ẩn còn lại, ta thay vào phương trình thứ hai để làm biến mất một ẩn. Khi ấy phương trình chỉ còn một ẩn duy nhất, giúp con giải ra giá trị cụ thể rất dễ dàng!";
  }

  switch (ctx.missionId) {
    case "knowledge":
      return "Bố gợi ý nhé: Phương pháp thế luôn đi theo 4 nhịp: (1) Rút một ẩn từ một phương trình, (2) Thế vào phương trình còn lại, (3) Giải phương trình một ẩn vừa có, (4) Thay ngược lại để tìm ẩn thứ hai và kết luận nghiệm.";
    case "mission1":
      if (ctx.currentStepTitle.includes("Bước 1")) {
        return "Con đọc kỹ đề bài Quầy bánh nhé: mình cần tìm số lượng bánh loại 1 và bánh loại 2. Vậy ta đặt x là số bánh loại 1, y là số bánh loại 2 (điều kiện nguyên dương).";
      }
      if (ctx.currentStepTitle.includes("Bước 2")) {
        return "Con lập hai phương trình từ hai dữ kiện: Tổng số bánh là 20 chiếc (x + y = 20), và tổng tiền là 50 nghìn đồng với giá 2 nghìn và 3 nghìn mỗi chiếc.";
      }
      if (ctx.currentStepTitle.includes("Bước 3")) {
        return "Từ phương trình x + y = 20, con chọn rút x hoặc rút y đều được. Nhớ chuyển vế thì phải đổi dấu nhé!";
      }
      if (ctx.currentStepTitle.includes("Bước 4")) {
        return "Con đem biểu thức vừa rút ở Bước 3 thay vào vị trí tương ứng trong phương trình 2x + 3y = 50. Đừng quên dùng dấu ngoặc đơn để nhân phân phối cho chính xác!";
      }
      return "Con đang làm rất tốt! Hãy nhân phá ngoặc cẩn thận, rút gọn các hạng tử chứa ẩn rồi tính ra giá trị cụ thể, sau đó thay ngược lại vào phương trình tổng x + y = 20 nhé.";
    case "mission2":
      if (ctx.currentStepTitle.includes("Bước 2")) {
        return "Mẹ nhắc tổng số túi là 15 và tổng khối lượng là 42 kg (loại 1 nặng 2 kg, loại 2 nặng 4 kg). Con ghép thành 2 phương trình từ hai dữ kiện đó nhé.";
      }
      return "Với hệ ở Kho nguyên liệu, phương trình x + y = 15 có hệ số bằng 1 nên rất dễ rút ẩn. Con thử rút x = 15 - y rồi thế vào phương trình khối lượng xem sao!";
    case "mission3":
      return "Đây là thử thách tự giải nên Bố chỉ gợi ý nhẹ thôi nhé: Con gọi x, y là số hộp mỗi loại, lập phương trình tổng số hộp (30) và tổng tiền (40x + 60y = 1400). Nhớ kiểm tra lại nghiệm sao cho x + y = 30!";
    default:
      return "Con cứ bình tĩnh đọc kỹ dữ kiện của cửa hàng nhé. Bố luôn ở đây hỗ trợ từng bước một cùng con!";
  }
}
