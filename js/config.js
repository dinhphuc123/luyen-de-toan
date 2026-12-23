/**
 * Cấu hình trung tâm cho ứng dụng Bộ 24 Đề Ôn Tập HK1 Toán 12
 * Bạn có thể tùy chỉnh thông tin, mật mã Admin và chế độ lưu trữ tại đây.
 */
window.APP_CONFIG = {
  appTitle: "ÔN TẬP HK I • TOÁN 12",
  appSubtitle: "Cấu trúc chuẩn 90 phút • 24 Mã đề độc lập • Tự chấm & Lời giải chi tiết",
  examDurationMinutes: 90,

  // Mật mã mở bảng Quản trị (Thống kê, Rubric, Xuất Excel) và xóa bản ghi
  // Khuyến nghị: Đổi mật mã này trước khi công khai lên GitHub
  adminPasscode: "admin123",
  deletePasscode: "12345@",

  /**
   * Chế độ lưu trữ kết quả thi:
   * - "local": Lưu trực tiếp trên trình duyệt (localStorage) — mặc định, chạy độc lập 100% không cần server
   * - "supabase": Đồng bộ đám mây qua Supabase của riêng bạn (điền thông tin bên dưới)
   * - "firebase": Đồng bộ đám mây qua Firebase Firestore của riêng bạn (điền thông tin bên dưới)
   */
  storageMode: "supabase",

  // Cấu hình Supabase (lưu kết quả thi + kho đề nhiều ảnh không giới hạn 1MB)
  // Điền URL và Anon Key từ Supabase -> Project Settings -> API
  supabase: {
    url: "https://hxpjcjaslnoglatygeno.supabase.co",
    anonKey: "sb_publishable_jgQC_s7mSRmNfKMcPU81ig_JvQbnCEl",
    table: "toan12_hk1_results",
    examsTable: "toan12_custom_exams"
  },

  // Cấu hình Firebase (chỉ dùng khi storageMode === "firebase")
  firebase: {
    apiKey: "AIzaSyA3Kl6fcqmC4kyaxMxiqqhHs1KcxQu3Cis",
    authDomain: "game-toan.firebaseapp.com",
    projectId: "game-toan",
    storageBucket: "game-toan.firebasestorage.app",
    messagingSenderId: "301105386362",
    appId: "1:301105386362:web:8af657ea174e07183c7cc3",
    measurementId: "G-YJ1D5K5ST5",
    collectionPath: "toan12_hk1_results"
  }
};
