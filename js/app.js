/**
 * Logic ứng dụng chính — Phiên bản Chuyên nghiệp:
 * - Bố cục 2 cột (Đề bài + Phiếu trả lời), Thanh tiến độ, Đánh dấu xem lại (🚩)
 * - Phím tắt bàn phím (←/→, A–D, F), Cảnh báo câu chưa làm trước khi nộp
 * - Lọc câu sai sau khi nộp, Thống kê Admin có KPI + Tìm kiếm + Lọc mã đề + Xuất Excel
 * - Lưu trữ độc lập (LocalStorage / Firebase riêng / Supabase) + Tự lưu nháp
 */
(function () {
  const CFG = window.APP_CONFIG || {};
  const TOTAL_SEC = (CFG.examDurationMinutes || 90) * 60;
  const THEME_KEY = "toan12_hk1_theme_v2";
  const GRADE_KEY = "toan12_selected_grade_v2";
  const PENDING_SUBMIT_KEY = "toan12_pending_submit_v2";

  // --- Trạng thái phiên làm bài ---
  let activeExam = null;
  let activeExamIndex = 0;
  let examItems = [];
  let currentIndex = 0;
  let isStarted = false;
  let isSubmitted = false;
  let isSubmitting = false;
  let lastSubmitPayload = null;
  let showSolutionsFlag = false;
  let onlyWrongFilter = false;
  let timerInterval = null;
  let timeLeft = TOTAL_SEC;
  let examStartTime = 0;
  let antiCheatEnabled = true;
  let tabSwitches = 0;
  let isAdmin = false;
  let currentStudent = { name: "", className: "" };
  let userAnswers = { p1: {}, p2: {}, p3: {}, p4Images: [] };
  let flaggedIds = new Set();

  const $ = (id) => document.getElementById(id);

  // =========================================================================
  // 1. KHỞI TẠO & THEME
  // =========================================================================
  function applyTheme(theme) {
    const t = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem(THEME_KEY, t);
    const icon = t === "dark" ? "☀️" : "🌙";
    if ($("welcomeThemeBtn")) $("welcomeThemeBtn").textContent = icon;
    if ($("examThemeBtn")) $("examThemeBtn").textContent = icon;
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(cur === "dark" ? "light" : "dark");
  }

  function getExamByKey(examKey) {
    if (window.CUSTOM_EXAMS && window.CUSTOM_EXAMS[String(examKey)]) {
      return window.CUSTOM_EXAMS[String(examKey)];
    }
    return window.ExamGenerator.getExamByIndex(Number(examKey) || 0);
  }

  function getBestScoreByCode() {
    const map = {};
    (window.AppStorage?.getRecords?.() || []).forEach((r) => {
      const c = String(r.examCode || "");
      const s = Number(r.score || 0);
      if (!c) return;
      if (map[c] === undefined || s > map[c]) map[c] = s;
    });
    return map;
  }

  function selectExamValue(val, labelText) {
    if ($("examSelect")) $("examSelect").value = val;
    if ($("selectedExamLabel")) $("selectedExamLabel").textContent = labelText || val;
    document.querySelectorAll(".exam-card").forEach((c) => c.classList.toggle("active", c.dataset.val === val));
    document.querySelectorAll(".exam-chip").forEach((c) => c.classList.toggle("active", c.dataset.val === val));
  }

  // Phát 1 mã đề ngẫu nhiên công bằng từ danh sách pool (2 lớp: chống lặp cá nhân + ưu tiên ít người trong lớp làm nhất)
  function pickFairFromPool(pool, studentName, studentClass) {
    if (!pool.length) return null;
    const records = window.AppStorage?.getRecords?.() || [];
    const norm = (s) => String(s || "").trim().toLowerCase();
    const sName = norm(studentName);
    const sClass = norm(studentClass);

    const myDone = new Set(
      records.filter((r) => norm(r.name) === sName && norm(r.className) === sClass).map((r) => String(r.examCode))
    );
    const classCounts = {};
    records
      .filter((r) => norm(r.className) === sClass)
      .forEach((r) => {
        const c = String(r.examCode);
        classCounts[c] = (classCounts[c] || 0) + 1;
      });

    let candidates = pool.filter((p) => !myDone.has(p.code));
    if (!candidates.length) candidates = pool;

    const minUse = Math.min(...candidates.map((p) => classCounts[p.code] || 0));
    const leastUsed = candidates.filter((p) => (classCounts[p.code] || 0) === minUse);
    return leastUsed[Math.floor(Math.random() * leastUsed.length)].key;
  }

  function populateExamSelector() {
    const listEl = $("examCardsList");
    if (!listEl) return;

    const grade = $("gradeSelect")?.value || "12";
    const bestScores = getBestScoreByCode();
    listEl.innerHTML = "";
    const cards = [];

    // 1. Khối 12: 1 thẻ duy nhất cho bộ 24 đề HK1 + 1 thẻ cho Đề Sở HN 1218
    if (grade === "12") {
      cards.push({
        val: "builtin_12",
        title: "📘 Đề Ôn Tập Cuối HK I — Toán 12",
        meta: "21 câu • Hệ thống tự phát 1 mã đề ngẫu nhiên • 90 phút",
        shortLabel: "Đề HK1 Toán 12",
        doneScore: null
      });
      if (window.CUSTOM_EXAMS?.["1218"]) {
        const ex = window.CUSTOM_EXAMS["1218"];
        cards.push({
          val: "exam:1218",
          title: ex.label || "⭐ Đề Sở GD&ĐT Hà Nội (Mã 1218)",
          meta: `${ex.items?.length || 22} câu • Thang 10,0đ • 90 phút`,
          shortLabel: "Đề Sở HN (1218)",
          doneScore: bestScores["1218"]
        });
      }
    }

    // 2. Mỗi bộ đề Admin tải lên (dù có 24 mã bên trong) CHỈ HIỆN 1 THẺ DUY NHẤT (ẩn nếu active === false)
    const bundles = (window.AppStorage?.getCustomBundles?.() || []).filter(
      (b) => String(b.grade || "12") === grade && (b.count > 0 || (Array.isArray(b.exams) && b.exams.length)) && (b.settings?.active !== false)
    );
    bundles.forEach((b) => {
      const firstEx = b.exams?.[0];
      const qCount = firstEx?.items?.length;
      const cleanTitle = String(b.title || "Bộ đề").replace(/\s*\(\d+\s*mã đề\)\s*$/i, "");
      const bundleScores = (b.exams || []).map((ex) => bestScores[String(ex.code)]).filter((s) => s !== undefined);
      const best = bundleScores.length ? Math.max(...bundleScores) : null;
      const durMin = b.settings?.durationMin || CFG.examDurationMinutes || 90;
      const lockIcon = b.settings?.examPassword ? "🔑 " : "";
      cards.push({
        val: `bundle:${b.bundleId}`,
        title: `📘 ${lockIcon}${cleanTitle}`,
        meta: `${qCount ? qCount + " câu • " : ""}Thang 10,0đ • ${durMin} phút`,
        shortLabel: cleanTitle,
        doneScore: best
      });
    });

    if (!cards.length) {
      listEl.innerHTML = `<div style="padding:12px;border-radius:11px;background:var(--surface-2);color:var(--text-muted);font-size:13px;text-align:center;">Chưa có đề Khối ${grade}.</div>`;
      if ($("examSelect")) $("examSelect").value = "";
      if ($("selectedExamLabel")) $("selectedExamLabel").textContent = "Chưa có đề";
      return;
    }

    cards.forEach((c, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "exam-card" + (idx === 0 ? " active" : "");
      btn.dataset.val = c.val;
      btn.innerHTML = `
        <div>
          <div class="exam-card-title">${escapeHtml(c.title)}</div>
          <div class="exam-card-meta">${escapeHtml(c.meta)}</div>
        </div>
        ${c.doneScore !== undefined && c.doneScore !== null ? `<span class="exam-done-tag">✅ ${c.doneScore.toFixed(2)}đ</span>` : ""}
      `;
      btn.onclick = () => selectExamValue(c.val, c.shortLabel);
      listEl.appendChild(btn);
    });
    selectExamValue(cards[0].val, cards[0].shortLabel);
  }

  function registerCustomBundles(bundles) {
    window.CUSTOM_EXAMS = window.CUSTOM_EXAMS || {};
    (bundles || []).forEach((b) => {
      const bGrade = String(b.grade || "12");
      (b.exams || []).forEach((ex) => {
        if (ex && ex.code && Array.isArray(ex.items) && ex.items.length) {
          window.CUSTOM_EXAMS[String(ex.code)] = { ...ex, grade: String(ex.grade || bGrade) };
        }
      });
    });
    populateExamSelector();
  }

  function applyGradeUI(grade) {
    const g = ["10", "11", "12"].includes(String(grade)) ? String(grade) : "12";
    localStorage.setItem(GRADE_KEY, g);
    if ($("gradeSelect")) $("gradeSelect").value = g;
    document.querySelectorAll(".grade-pill").forEach((p) => p.classList.toggle("active", p.dataset.grade === g));
    if ($("appTitleHeading")) $("appTitleHeading").textContent = CFG.appTitle || "LUYỆN ĐỀ TOÁN THPT";
    if ($("appSubtitleHeading")) {
      $("appSubtitleHeading").textContent = `Toán Khối ${g} • Thi thử 90 phút • Tự chấm & Lời giải chi tiết`;
    }
    const topTitle = document.querySelector(".top-exam-title");
    if (topTitle) topTitle.textContent = `LUYỆN ĐỀ TOÁN THPT • KHỐI ${g}`;
    populateExamSelector();
  }

  function updateStorageIndicator(state, label, tooltip) {
    ["storageStatusDot", "storageStatusDotInner"].forEach((id) => {
      const dot = $(id);
      if (!dot) return;
      dot.classList.remove("connected", "local", "error");
      if (state === "connected" || state === "local" || state === "error") {
        dot.classList.add(state);
      }
      if (tooltip) dot.parentElement.title = tooltip;
    });
    if ($("lbStorageBadge") && label) $("lbStorageBadge").textContent = label;
  }

  function checkDraftOnLoad() {
    const draft = window.AppStorage.loadDraft();
    const box = $("resumeDraftBox");
    if (!draft || !box) return;
    const mins = Math.floor((draft.timeLeft || 0) / 60);
    const codeLabel = draft.examData?.code
      ? String(draft.examData.code)
      : ((window.CUSTOM_EXAMS && window.CUSTOM_EXAMS[String(draft.examIndex)])
          ? String(draft.examIndex)
          : String(101 + Number(draft.examIndex)));
    $("resumeDraftText").innerHTML =
      `📌 Phát hiện bài đang làm dở của <b>${escapeHtml(draft.student.name)} (${escapeHtml(draft.student.className)})</b> — <b>Mã đề ${codeLabel}</b> (còn ~${mins} phút).`;
    box.style.display = "block";
  }

  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // =========================================================================
  // 2. MODAL HELPER
  // =========================================================================
  function showMessage(title, text) {
    $("messageModalTitle").textContent = title || "Thông báo";
    $("messageModalText").textContent = text;
    $("messageModalInputWrap").style.display = "none";
    $("messageModalConfirmBtn").style.display = "none";
    $("messageModalCloseBtn").textContent = "Đóng";
    $("messageModal").style.display = "flex";
  }

  function showConfirm(title, text, onConfirm) {
    $("messageModalTitle").textContent = title || "Xác nhận";
    $("messageModalText").textContent = text;
    $("messageModalInputWrap").style.display = "none";
    const btn = $("messageModalConfirmBtn");
    btn.style.display = "inline-flex";
    btn.textContent = "Xác nhận";
    btn.onclick = () => {
      $("messageModal").style.display = "none";
      onConfirm();
    };
    $("messageModalCloseBtn").textContent = "Hủy";
    $("messageModal").style.display = "flex";
  }

  function showPasswordPrompt(title, text, onSubmit, showEmail = false) {
    $("messageModalTitle").textContent = title;
    $("messageModalText").textContent = text;
    $("messageModalInputWrap").style.display = "block";
    const emailInp = $("messageModalEmail");
    if (emailInp) {
      emailInp.style.display = showEmail ? "block" : "none";
      emailInp.value = "";
    }
    const inp = $("messageModalInput");
    inp.value = "";
    const btn = $("messageModalConfirmBtn");
    btn.style.display = "inline-flex";
    btn.textContent = "Mở khóa";
    const handle = () => {
      const val = inp.value;
      const em = emailInp ? emailInp.value.trim() : "";
      $("messageModal").style.display = "none";
      onSubmit(val, em);
    };
    btn.onclick = handle;
    inp.onkeydown = (e) => { if (e.key === "Enter") handle(); };
    $("messageModalCloseBtn").textContent = "Hủy";
    $("messageModal").style.display = "flex";
    setTimeout(() => (showEmail && emailInp ? emailInp : inp).focus(), 60);
  }

  // =========================================================================
  // 3. BẮT ĐẦU / KHÔI PHỤC BÀI THI
  // =========================================================================
  function updatePartTabsUI() {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    examItems.forEach((it) => { counts[it.part] = (counts[it.part] || 0) + 1; });
    const labels = {
      1: `Phần I (1–${counts[1]})`,
      2: `Phần II (1–${counts[2]})`,
      3: `Phần III (1–${counts[3]})`,
      4: `Phần IV (Tự luận)`
    };
    document.querySelectorAll(".part-tab").forEach((btn) => {
      const p = Number(btn.dataset.part);
      btn.style.display = counts[p] > 0 ? "inline-flex" : "none";
      if (counts[p] > 0) btn.textContent = labels[p];
    });
  }

  function launchExam({ examIndex, examData, student, answers, remainingSec, startTime, antiCheat, switches, flagged, savedIndex }) {
    activeExamIndex = examIndex;
    if (examData && examData.code && Array.isArray(examData.items)) {
      window.CUSTOM_EXAMS = window.CUSTOM_EXAMS || {};
      window.CUSTOM_EXAMS[String(examData.code)] = examData;
    }
    activeExam = examData || getExamByKey(examIndex);
    examItems = activeExam.items;
    currentStudent = student;
    userAnswers = answers || { p1: {}, p2: {}, p3: {}, p4Images: [] };
    if (!Array.isArray(userAnswers.p4Images)) userAnswers.p4Images = [];
    flaggedIds = new Set(Array.isArray(flagged) ? flagged : []);
    timeLeft = typeof remainingSec === "number" ? remainingSec : TOTAL_SEC;
    examStartTime = startTime || Date.now();
    antiCheatEnabled = Boolean(antiCheat);
    tabSwitches = switches || 0;
    isStarted = true;
    isSubmitted = false;
    showSolutionsFlag = false;
    onlyWrongFilter = false;
    currentIndex = (typeof savedIndex === "number" && savedIndex >= 0 && savedIndex < examItems.length) ? savedIndex : 0;

    $("studentDisplay").textContent = `👤 ${student.name} (${student.className})`;
    $("examCodeBadge").textContent = `Mã đề: ${activeExam.code}`;
    $("resultBanner").style.display = "none";
    $("submitBtn").style.display = "inline-flex";
    $("viewAnsBtn").style.display = "none";
    $("newExamBtn").style.display = "none";
    $("wrongFilterBtn").style.display = "none";
    $("wrongFilterBtn").classList.remove("active");

    $("welcomeScreen").style.display = "none";
    $("welcomeTools").style.display = "none";
    $("topControlBar").style.display = "flex";
    $("examWorkspace").style.display = "flex";
    $("bottomDock").style.display = "flex";

    updateAntiCheatUI();
    updateAdminUI();
    updatePartTabsUI();
    renderCurrentQuestion();
    updateTimerDisplay();
    persistDraft();

    clearInterval(timerInterval);
    let tickCount = 0;
    timerInterval = setInterval(() => {
      timeLeft--;
      tickCount++;
      updateTimerDisplay();
      if (tickCount % 10 === 0) persistDraft();
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        submitExam(true);
      }
    }, 1000);
  }

  async function startNewExam() {
    const name = $("studentName").value.trim();
    const className = $("studentClass").value.trim();
    const alertBox = $("customAlert");
    if (!name || !className) {
      alertBox.textContent = "❌ Vui lòng nhập đầy đủ Họ tên và Lớp!";
      alertBox.style.display = "block";
      return;
    }
    alertBox.style.display = "none";

    const selVal = $("examSelect").value;
    const grade = $("gradeSelect")?.value || "12";
    if (!selVal) {
      alertBox.textContent = `❌ Khối ${grade} chưa có đề thi. Admin vui lòng vào ⚙️ → Kho đề để nhập file .docx!`;
      alertBox.style.display = "block";
      return;
    }
    let examIndex = null;
    if (selVal === "builtin_12" || selVal === "random") {
      const pool = Array.from({ length: window.ExamGenerator?.TOTAL_EXAMS || 24 }, (_, i) => ({ key: i, code: String(101 + i) }));
      examIndex = pickFairFromPool(pool, name, className);
    } else if (selVal.startsWith("bundle:")) {
      const bId = selVal.slice(7);
      const startBtn = $("startBtn");
      if (startBtn) { startBtn.disabled = true; startBtn.textContent = "⏳ Đang tải đề thi..."; }
      try {
        const bundle = (window.AppStorage?.getCustomBundles?.() || []).find((b) => b.bundleId === bId);
        const st = bundle?.settings || {};
        const now = Date.now();
        if (st.openAt && now < new Date(st.openAt).getTime()) {
          alertBox.textContent = `⏳ Chưa đến giờ mở đề! Đề sẽ mở lúc ${new Date(st.openAt).toLocaleString("vi-VN")}.`;
          alertBox.style.display = "block";
          return;
        }
        if (st.closeAt && now > new Date(st.closeAt).getTime()) {
          alertBox.textContent = `🔒 Đã quá giờ đóng đề (${new Date(st.closeAt).toLocaleString("vi-VN")}).`;
          alertBox.style.display = "block";
          return;
        }
        if (st.examPassword) {
          const entered = window.prompt("🔑 Nhập mật khẩu phòng thi do giáo viên cung cấp:");
          if (entered === null || entered.trim() !== String(st.examPassword).trim()) {
            alertBox.textContent = "❌ Mật khẩu phòng thi không chính xác!";
            alertBox.style.display = "block";
            return;
          }
        }
        const loadedExams = await window.AppStorage.loadBundleExams(bId);
        if (bundle && loadedExams.length) {
          bundle.exams = loadedExams;
          registerCustomBundles([bundle]);
        }
        const bCodes = new Set((loadedExams || []).map((ex) => String(ex.code)));
        if (st.limitOneAttempt) {
          const already = (window.AppStorage?.getRecords?.() || []).some(
            (r) => r.name.trim().toLowerCase() === name.toLowerCase() &&
                   r.className.trim().toLowerCase() === className.toLowerCase() &&
                   bCodes.has(String(r.examCode))
          );
          if (already) {
            alertBox.textContent = "🔒 Bộ đề này đang bật chế độ giới hạn 1 lượt thi/học sinh. Bạn đã hoàn thành rồi!";
            alertBox.style.display = "block";
            return;
          }
        }
        const pool = (loadedExams || []).map((ex) => ({ key: String(ex.code), code: String(ex.code) }));
        examIndex = pickFairFromPool(pool, name, className);
        const customSec = (Number(st.durationMin) > 0 ? Number(st.durationMin) : (CFG.examDurationMinutes || 90)) * 60;
        launchExam({
          examIndex,
          student: { name, className },
          answers: { p1: {}, p2: {}, p3: {}, p4Images: [] },
          remainingSec: customSec,
          startTime: Date.now(),
          antiCheat: $("antiCheatToggle").checked,
          switches: 0,
          flagged: []
        });
        return;
      } finally {
        if (startBtn) { startBtn.disabled = false; startBtn.textContent = "🚀 BẮT ĐẦU LÀM BÀI"; }
      }
    } else if (selVal.startsWith("exam:")) {
      examIndex = selVal.slice(5);
    } else {
      examIndex = (window.CUSTOM_EXAMS && window.CUSTOM_EXAMS[selVal]) ? selVal : Number(selVal);
    }
    if (examIndex === null || examIndex === undefined) {
      alertBox.textContent = `❌ Khối ${grade} chưa có đề thi khả dụng!`;
      alertBox.style.display = "block";
      return;
    }

    launchExam({
      examIndex,
      student: { name, className },
      answers: { p1: {}, p2: {}, p3: {} },
      remainingSec: TOTAL_SEC,
      startTime: Date.now(),
      antiCheat: $("antiCheatToggle").checked,
      switches: 0,
      flagged: []
    });
  }

  function persistDraft() {
    if (!isStarted || isSubmitted) return;
    window.AppStorage.saveDraft({
      examIndex: activeExamIndex,
      examData: activeExam,
      student: currentStudent,
      answers: userAnswers,
      timeLeft,
      remainingSec: timeLeft,
      savedIndex: currentIndex,
      startTime: examStartTime,
      antiCheat: antiCheatEnabled,
      switches: tabSwitches,
      flagged: Array.from(flaggedIds)
    });
  }

  function updateTimerDisplay() {
    const m = Math.max(0, Math.floor(timeLeft / 60));
    const s = Math.max(0, timeLeft % 60);
    $("timerDisplay").textContent = `⏰ ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateAntiCheatUI() {
    const badge = $("antiCheatBadge");
    const stage = $("questionStage");
    if (antiCheatEnabled && isStarted && !isSubmitted) {
      badge.style.display = "inline-flex";
      badge.textContent = `⚠️ Rời tab: ${tabSwitches}`;
      stage.classList.add("no-copy");
    } else {
      badge.style.display = "none";
      stage.classList.remove("no-copy");
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && isStarted && !isSubmitted && antiCheatEnabled) {
      tabSwitches++;
      updateAntiCheatUI();
      persistDraft();
    }
  });

  // =========================================================================
  // 4. HIỂN THỊ CÂU HỎI, TIẾN ĐỘ, ĐÁNH DẤU & PHÍM TẮT
  // =========================================================================
  function renderMath(el) {
    if (window.renderMathInElement && el) {
      window.renderMathInElement(el, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false }
        ],
        throwOnError: false
      });
    }
  }

  function isItemAnswered(item) {
    if (item.part === 1) return Boolean(userAnswers.p1[item.id]);
    if (item.part === 2) {
      const ans = userAnswers.p2[item.id] || {};
      return Object.keys(ans).length > 0;
    }
    if (item.part === 3) return Boolean((userAnswers.p3[item.id] || "").trim());
    return false;
  }

  function updateProgressBar() {
    const gradable = examItems.filter((it) => it.part !== 4);
    const done = gradable.filter(isItemAnswered).length;
    const pct = gradable.length ? Math.round((done / gradable.length) * 100) : 0;
    $("progressText").textContent = `Tiến độ: ${done} / ${gradable.length} câu trắc nghiệm${flaggedIds.size ? ` • 🚩 ${flaggedIds.size} câu xem lại` : ""}`;
    $("progressPercent").textContent = `${pct}%`;
    $("progressFill").style.width = `${pct}%`;
  }

  function toggleFlagCurrent() {
    const item = examItems[currentIndex];
    if (!item) return;
    if (flaggedIds.has(item.id)) flaggedIds.delete(item.id);
    else flaggedIds.add(item.id);
    persistDraft();
    renderCurrentQuestion();
  }

  function renderCurrentQuestion() {
    const item = examItems[currentIndex];
    if (!item) return;

    document.querySelectorAll(".part-tab").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.part) === item.part);
    });

    const partNames = { 1: "Phần I • Trắc nghiệm", 2: "Phần II • Đúng / Sai", 3: "Phần III • Trả lời ngắn", 4: "Phần IV • Tự luận" };
    $("qHeaderMeta").innerHTML = `
      <span class="q-badge part">${partNames[item.part]} — Câu ${item.qNum}</span>
      <span class="q-badge level">${escapeHtml(item.level)}</span>
      <span class="q-badge">${escapeHtml(item.topic)}</span>
    `;

    const fBtn = $("flagBtn");
    const isFlagged = flaggedIds.has(item.id);
    fBtn.classList.toggle("flagged", isFlagged);
    fBtn.textContent = isFlagged ? "🚩 Đã đánh dấu" : "🚩 Xem lại";

    $("qStem").innerHTML = item.part === 4 ? item.text : `<b>Câu ${item.qNum}.</b> ${item.text}`;
    $("qFigureWrap").innerHTML = item.svg
      ? `<div class="q-figure-area"><div class="q-figure-box">${item.svg}</div>${item.svgCaption ? `<div class="q-figure-caption">${escapeHtml(item.svgCaption)}</div>` : ""}</div>`
      : "";

    const area = $("qAnswerArea");
    area.innerHTML = "";

    if (item.part === 1) {
      const grid = document.createElement("div");
      grid.className = "stage-options-p1";
      const letters = ["A", "B", "C", "D"];
      item.options.forEach((optText, idx) => {
        const letter = letters[idx];
        const card = document.createElement("div");
        card.className = "stage-opt-card";
        const chosen = userAnswers.p1[item.id] === letter;
        if (isSubmitted) {
          if (letter === item.answer) card.classList.add("correct");
          else if (chosen) card.classList.add("wrong");
        } else if (chosen) {
          card.classList.add("selected");
        }
        card.innerHTML = `<span class="opt-letter">${letter}</span><span>${optText}</span>`;
        if (!isSubmitted) {
          card.onclick = () => {
            userAnswers.p1[item.id] = letter;
            persistDraft();
            renderCurrentQuestion();
          };
        }
        grid.appendChild(card);
      });
      area.appendChild(grid);
    } else if (item.part === 2) {
      const wrap = document.createElement("div");
      wrap.className = "stage-options-p2";
      const curAns = userAnswers.p2[item.id] || {};
      item.statements.forEach((st, idx) => {
        const row = document.createElement("div");
        row.className = "p2-row";
        const val = curAns[idx];
        const rightAns = item.answer[idx];
        const badge = isSubmitted
          ? `<span style="font-size:12.5px;font-weight:700;margin-left:8px;color:${val === rightAns ? "var(--accent-bright)" : "var(--danger)"}">(${rightAns === "Đ" ? "Đúng" : "Sai"})</span>`
          : "";
        row.innerHTML = `
          <div class="p2-text"><b>${st.letter})</b> ${st.text}${badge}</div>
          <div class="p2-btns">
            <button type="button" class="p2-btn ${val === "Đ" ? "active-d" : ""}" ${isSubmitted ? "disabled" : ""}>Đúng</button>
            <button type="button" class="p2-btn ${val === "S" ? "active-s" : ""}" ${isSubmitted ? "disabled" : ""}>Sai</button>
          </div>
        `;
        if (!isSubmitted) {
          const [btnD, btnS] = row.querySelectorAll(".p2-btn");
          btnD.onclick = () => {
            userAnswers.p2[item.id] = { ...(userAnswers.p2[item.id] || {}), [idx]: "Đ" };
            persistDraft();
            renderCurrentQuestion();
          };
          btnS.onclick = () => {
            userAnswers.p2[item.id] = { ...(userAnswers.p2[item.id] || {}), [idx]: "S" };
            persistDraft();
            renderCurrentQuestion();
          };
        }
        wrap.appendChild(row);
      });
      area.appendChild(wrap);
    } else if (item.part === 3) {
      const box = document.createElement("div");
      box.className = "stage-p3-box";
      const curVal = userAnswers.p3[item.id] || "";
      box.innerHTML = `
        <label for="p3Input" style="font-weight:700;">Đáp số:</label>
        <input type="text" id="p3Input" placeholder="VD: 8,3 hoặc -4" value="${escapeHtml(curVal)}" ${isSubmitted ? "disabled" : ""} />
        ${isSubmitted ? `<span style="font-weight:700;color:var(--accent-bright);">Đáp án chuẩn: ${escapeHtml(String(item.answer || "").split("||")[0])}</span>` : ""}
      `;
      area.appendChild(box);
      const inp = box.querySelector("#p3Input");
      if (inp && !isSubmitted) {
        inp.addEventListener("input", () => {
          userAnswers.p3[item.id] = inp.value;
          persistDraft();
          renderDots();
          updateProgressBar();
        });
      }
    } else {
      const imgs = userAnswers.p4Images || [];
      const thumbsHtml = imgs.map((url, idx) => `
        <div style="position:relative;display:inline-block;">
          <a href="${escapeHtml(url)}" target="_blank"><img src="${escapeHtml(url)}" style="height:86px;border-radius:8px;border:1px solid var(--border-strong);display:block;" /></a>
          ${!isSubmitted ? `<button type="button" data-rm-p4img="${idx}" style="position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:none;background:var(--danger);color:#fff;font-size:12px;cursor:pointer;">✕</button>` : ""}
        </div>
      `).join("");
      area.innerHTML = `
        <div class="p4-note">
          <div style="margin-bottom:10px;">✍️ <b>Phần Tự luận:</b> Làm bài ra giấy rồi bấm nút bên dưới để chụp ảnh (hoặc chọn ảnh) gửi cho giáo viên chấm.</div>
          ${!isSubmitted ? `
            <label class="btn btn-blue" style="cursor:pointer;">
              📷 Chụp / Chọn ảnh bài làm
              <input type="file" id="p4PhotoInput" accept="image/*" multiple capture="environment" style="display:none;" />
            </label>
            <span id="p4UploadStatus" style="font-size:12.5px;color:var(--text-muted);margin-left:8px;"></span>
          ` : ""}
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">${thumbsHtml}</div>
        </div>
      `;
      area.querySelectorAll("[data-rm-p4img]").forEach((btn) => {
        btn.onclick = () => {
          userAnswers.p4Images.splice(Number(btn.dataset.rmP4img), 1);
          persistDraft();
          renderCurrentQuestion();
        };
      });
      const p4Inp = area.querySelector("#p4PhotoInput");
      if (p4Inp) {
        p4Inp.addEventListener("change", async (ev) => {
          const files = Array.from(ev.target.files || []);
          if (!files.length) return;
          const st = area.querySelector("#p4UploadStatus");
          if (st) st.textContent = "⏳ Đang nén & tải ảnh lên...";
          for (const f of files) {
            const url = await compressAndUploadStudentPhoto(f);
            if (url) userAnswers.p4Images.push(url);
          }
          persistDraft();
          renderCurrentQuestion();
        });
      }
    }

    $("qSolutionWrap").innerHTML = (isSubmitted && showSolutionsFlag && item.solution)
      ? `<div class="solution-box"><b>💡 Lời giải chi tiết:</b><br>${item.solution}</div>`
      : "";

    renderDots();
    updateProgressBar();
    $("dockCounter").textContent = `${currentIndex + 1} / ${examItems.length}`;
    $("prevBtn").disabled = currentIndex === 0;
    $("nextBtn").disabled = currentIndex === examItems.length - 1;

    renderMath($("questionStage"));
  }

  function renderDots() {
    const wrap = $("qFooterDots");
    wrap.innerHTML = "";
    examItems.forEach((it, idx) => {
      if (onlyWrongFilter && isSubmitted && (it.part === 4 || checkItemCorrect(it))) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dot-btn";
      btn.textContent = `${it.part}.${it.qNum}`;
      if (idx === currentIndex) btn.classList.add("current");
      if (flaggedIds.has(it.id)) btn.classList.add("flagged");
      if (isSubmitted && it.part !== 4) {
        btn.classList.add(checkItemCorrect(it) ? "correct" : "wrong");
      } else if (isItemAnswered(it)) {
        btn.classList.add("answered");
      }
      btn.onclick = () => {
        currentIndex = idx;
        closeQuestionSheet();
        renderCurrentQuestion();
      };
      wrap.appendChild(btn);
    });
  }

  // Phím tắt bàn phím khi làm bài
  document.addEventListener("keydown", (e) => {
    if (!isStarted) return;
    const tag = (e.target?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (document.querySelector('.modal[style*="flex"]')) return;

    if (e.key === "ArrowLeft" && currentIndex > 0) {
      currentIndex--; renderCurrentQuestion();
    } else if (e.key === "ArrowRight" && currentIndex < examItems.length - 1) {
      currentIndex++; renderCurrentQuestion();
    } else if (e.key.toLowerCase() === "f") {
      toggleFlagCurrent();
    } else if (!isSubmitted && examItems[currentIndex]?.part === 1) {
      const map = { a: "A", b: "B", c: "C", d: "D", "1": "A", "2": "B", "3": "C", "4": "D" };
      const letter = map[e.key.toLowerCase()];
      if (letter) {
        userAnswers.p1[examItems[currentIndex].id] = letter;
        persistDraft();
        renderCurrentQuestion();
      }
    }
  });

  // =========================================================================
  // 5. HÀM CHẤM ĐIỂM CHUẨN XÁC (PHẦN I, II, III — CHUẨN BỘ GD&ĐT)
  // =========================================================================
  function normalizeNum(v) {
    let s = String(v ?? "").trim().replace(/\u2212/g, "-").replace(/,/g, ".").replace(/\s+/g, "");
    if (!s) return "";
    // Quy đổi phân số (VD: 3/4 -> 0.75, -1/2 -> -0.5) để chấm tương đương phân số <-> số thập phân
    const fm = s.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
    if (fm) {
      const den = Number(fm[2]);
      if (Number.isFinite(den) && den !== 0) {
        return String(Math.round((Number(fm[1]) / den) * 1e6) / 1e6);
      }
    }
    if (/^[+-]?\d+(\.\d+)?$/.test(s)) {
      const n = Number(s);
      if (Number.isFinite(n)) return String(Math.round(n * 1e6) / 1e6);
    }
    return s.toLowerCase();
  }

  function matchShortAnswer(userVal, answerKey) {
    const u = normalizeNum(userVal);
    if (!u) return false;
    return String(answerKey || "").split("||").some((ans) => normalizeNum(ans) === u);
  }

  function checkItemCorrect(item, answers = userAnswers) {
    if (item.part === 1) {
      return String(answers.p1?.[item.id] || "").trim().toUpperCase() === String(item.answer || "").trim().toUpperCase();
    }
    if (item.part === 2) {
      const a = answers.p2?.[item.id] || {};
      return Array.isArray(item.answer) && item.answer.length === 4 && item.answer.every((v, i) => a[i] === v);
    }
    if (item.part === 3) return matchShortAnswer(answers.p3?.[item.id], item.answer);
    return false;
  }

  function gradeExam(items, answers = userAnswers) {
    let p1Score = 0, p2Score = 0, p3Score = 0;
    const wrongIds = [];
    const p2Scale = [0, 0.25, 0.5, 0.75, 1.0];

    (items || []).forEach((item) => {
      if (item.part === 1) {
        if (checkItemCorrect(item, answers)) p1Score += 0.25;
        else wrongIds.push(`${item.part}.${item.qNum}`);
      } else if (item.part === 2) {
        const a = answers.p2?.[item.id] || {};
        let right = 0;
        (item.answer || []).forEach((v, i) => { if (a[i] === v) right++; });
        p2Score += p2Scale[right] || 0;
        if (right < 4) wrongIds.push(`${item.part}.${item.qNum}`);
      } else if (item.part === 3) {
        if (checkItemCorrect(item, answers)) p3Score += 0.5;
        else wrongIds.push(`${item.part}.${item.qNum}`);
      }
    });

    p1Score = Math.round(p1Score * 100) / 100;
    p2Score = Math.round(p2Score * 100) / 100;
    p3Score = Math.round(p3Score * 100) / 100;
    const total = Math.round((p1Score + p2Score + p3Score) * 100) / 100;
    return { p1Score, p2Score, p3Score, total, wrongIds };
  }

  function calculateScore() {
    return gradeExam(examItems, userAnswers);
  }

  async function submitExam(auto = false) {
    if (isSubmitted) return;
    if (!auto) {
      const gradable = examItems.filter((it) => it.part !== 4);
      const done = gradable.filter(isItemAnswered).length;
      const missing = gradable.length - done;
      let msg = `Bạn đã trả lời ${done}/${gradable.length} câu trắc nghiệm.`;
      if (missing > 0) msg += `\n⚠️ Còn ${missing} câu chưa làm.`;
      if (flaggedIds.size > 0) msg += `\n🚩 Có ${flaggedIds.size} câu đang đánh dấu xem lại.`;
      msg += `\n\nBạn có chắc chắn muốn nộp bài ngay?`;
      showConfirm("Xác nhận nộp bài", msg, () => finalizeSubmit());
    } else {
      finalizeSubmit();
    }
  }

  // Hàm kiểm tra tính hợp lệ & xác nhận nộp bài lên Supabase (chống nộp đúp + biên lai + gửi lại khi rớt mạng)
  async function validateAndVerifySubmission(payload) {
    if (!payload.name || !payload.className || !payload.examCode) {
      throw new Error("Thiếu thông tin Họ tên, Lớp hoặc Mã đề.");
    }
    if (!Number.isFinite(payload.score) || payload.score < 0 || payload.score > 10) {
      throw new Error("Điểm số không hợp lệ.");
    }
    return await window.AppStorage.saveResult(payload);
  }

  async function finalizeSubmit() {
    if (isSubmitted || isSubmitting) return;
    isSubmitting = true;
    const subBtn = $("submitBtn");
    if (subBtn) { subBtn.disabled = true; subBtn.textContent = "⏳ Đang nộp bài..."; }

    isSubmitted = true;
    clearInterval(timerInterval);
    window.AppStorage.clearDraft();
    if ($("resumeDraftBox")) $("resumeDraftBox").style.display = "none";
    updateAntiCheatUI();

    const activeBundle = (window.AppStorage?.getCustomBundles?.() || []).find(
      (b) => (b.exams || []).some((ex) => String(ex.code) === String(activeExam.code))
    );
    const hideSol = Boolean(activeBundle?.settings?.hideSolutions);
    showSolutionsFlag = !hideSol;

    const { p1Score, p2Score, p3Score, total } = calculateScore();
    const wrongIds = examItems
      .filter((it) => it.part !== 4 && !checkItemCorrect(it))
      .map((it) => `${it.part}.${it.qNum}`);
    const durationSec = Math.max(1, Math.round((Date.now() - examStartTime) / 1000));
    const prevRecords = window.AppStorage.getRecords().filter(
      (r) => r.name.toLowerCase() === currentStudent.name.toLowerCase() && r.className.toLowerCase() === currentStudent.className.toLowerCase()
    );

    lastSubmitPayload = {
      name: currentStudent.name,
      className: currentStudent.className,
      examCode: activeExam.code,
      attempt: prevRecords.length + 1,
      durationSec,
      score: total,
      essayScore: 0,
      essayImages: userAnswers.p4Images || [],
      userAnswers: { p1: userAnswers.p1, p2: userAnswers.p2, p3: userAnswers.p3 },
      tabSwitches,
      wrongIds,
      startTime: examStartTime,
      timestamp: Date.now()
    };

    const saved = await validateAndVerifySubmission(lastSubmitPayload);
    if (!saved.cloudSaved && (CFG.storageMode === "supabase" && CFG.supabase?.url)) {
      try { localStorage.setItem(PENDING_SUBMIT_KEY, JSON.stringify(lastSubmitPayload)); } catch {}
    } else {
      try { localStorage.removeItem(PENDING_SUBMIT_KEY); } catch {}
    }
    isSubmitting = false;
    if (subBtn) { subBtn.disabled = false; subBtn.textContent = "✔ Nộp bài"; }

    const needCloud = (CFG.storageMode === "supabase" && CFG.supabase?.url && CFG.supabase?.anonKey);
    const receiptHtml = saved.cloudSaved
      ? `<span style="color:var(--accent-bright);font-weight:700;">✅ Đã xác nhận nộp bài lên hệ thống • Mã biên lai: #${escapeHtml(saved.receiptId)} (${fmtTime(lastSubmitPayload.timestamp)})</span>`
      : (needCloud
          ? `<span style="color:var(--amber);font-weight:700;">⚠️ Rớt mạng lúc gửi lên hệ thống (${escapeHtml(saved.error || "lỗi mạng")}). Bài đã lưu tạm trên máy!</span> <button type="button" class="btn btn-amber" id="retrySubmitBtn" style="padding:3px 10px;font-size:12px;margin-left:6px;">🔄 Gửi lại lên hệ thống</button>`
          : `Đã lưu cục bộ trên máy`);
    const hasPart4 = examItems.some((i) => i.part === 4);
    const maxNum = 10;
    const ratio = total / maxNum;
    const rankLabel = ratio >= 0.85 ? "🏆 Xuất sắc" : ratio >= 0.7 ? "🌟 Khá" : ratio >= 0.5 ? "✅ Đạt" : "📘 Cần ôn thêm";
    const p1Max = (examItems.filter(i => i.part === 1).length * 0.25).toFixed(2).replace(".", ",");
    const p2Max = (examItems.filter(i => i.part === 2).length * 1.0).toFixed(2).replace(".", ",");
    const p3Max = (examItems.filter(i => i.part === 3).length * 0.5).toFixed(2).replace(".", ",");

    $("resultBanner").innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px;">
        <div style="font-size:19px;font-weight:800;color:var(--accent-bright);">
          🎉 KẾT QUẢ: ${total.toFixed(2)} / 10,00 điểm
        </div>
        <span class="pill-badge" style="border-color:var(--accent);color:var(--accent-bright);">${rankLabel}</span>
      </div>
      <div>
        • Phần I: <b>${p1Score.toFixed(2)}/${p1Max}đ</b> &nbsp;|&nbsp;
        Phần II: <b>${p2Score.toFixed(2)}/${p2Max}đ</b> &nbsp;|&nbsp;
        Phần III: <b>${p3Score.toFixed(2)}/${p3Max}đ</b>${hasPart4 ? " &nbsp;|&nbsp; Phần IV: <i>Tự luận 3,00đ (đối chiếu lời giải)</i>" : ""}
      </div>
      <div style="font-size:13px;color:var(--text-muted);margin-top:6px;">
        ⏱️ Thời gian làm: ${Math.floor(durationSec / 60)} phút ${durationSec % 60} giây • Rời tab: ${tabSwitches} lần
      </div>
      <div id="submitReceiptRow" style="font-size:13px;margin-top:6px;">${receiptHtml}</div>
    `;
    const retryBtn = $("retrySubmitBtn");
    if (retryBtn) {
      retryBtn.onclick = async () => {
        retryBtn.disabled = true;
        retryBtn.textContent = "⏳ Đang gửi lại...";
        const retryRes = await validateAndVerifySubmission(lastSubmitPayload);
        if (retryRes.cloudSaved) {
          $("submitReceiptRow").innerHTML = `<span style="color:var(--accent-bright);font-weight:700;">✅ Đã gửi lại thành công! Mã biên lai: #${escapeHtml(retryRes.receiptId)}</span>`;
        } else {
          retryBtn.disabled = false;
          retryBtn.textContent = "🔄 Thử gửi lại";
        }
      };
    }
    $("resultBanner").style.display = "block";
    $("submitBtn").style.display = "none";
    $("viewAnsBtn").style.display = hideSol ? "none" : "inline-flex";
    $("viewAnsBtn").textContent = "🙈 Ẩn lời giải";
    $("newExamBtn").style.display = "inline-flex";
    $("wrongFilterBtn").style.display = "inline-flex";
    renderCurrentQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // =========================================================================
  // 6. QUẢN TRỊ (ADMIN), KPI, BỘ LỌC, RUBRIC & XUẤT EXCEL
  // =========================================================================
  function updateAdminUI() {
    document.querySelectorAll(".admin-only-btn").forEach((btn) => {
      btn.style.display = isAdmin ? "inline-flex" : "none";
    });
    if ($("welcomeAdminBtn")) $("welcomeAdminBtn").style.display = isAdmin ? "inline-flex" : "none";
    if ($("examAdminBtn")) $("examAdminBtn").style.display = isAdmin ? "inline-flex" : "none";
  }

  function openAdminFlow() {
    const needSbAuth = (CFG.storageMode === "supabase" && CFG.supabase?.url && CFG.supabase?.anonKey);
    if (isAdmin && (!needSbAuth || window.AppStorage.getAdminSession())) {
      openLeaderboard();
      return;
    }
    showPasswordPrompt(
      "🔐 Đăng nhập Giáo viên",
      needSbAuth
        ? "Nhập Email và Mật khẩu tài khoản Giáo viên (Supabase Auth) để quản lý đề & điểm:"
        : "Nhập mật mã Admin để xem Thống kê, Rubric & Xuất Excel:",
      async (code, email) => {
        if (needSbAuth) {
          if (!email || !code) {
            showMessage("Thiếu thông tin", "❌ Vui lòng nhập đầy đủ Email và Mật khẩu Giáo viên!");
            return;
          }
          try {
            await window.AppStorage.adminSignIn(email, code);
            isAdmin = true;
            updateAdminUI();
            openLeaderboard();
          } catch (err) {
            showMessage("Đăng nhập thất bại", "❌ " + (err.message || err));
          }
          return;
        }
        if (code === (CFG.adminPasscode || "admin123")) {
          isAdmin = true;
          updateAdminUI();
          openLeaderboard();
        } else {
          showMessage("Sai mật mã", "❌ Mật mã Admin không chính xác!");
        }
      },
      needSbAuth
    );
  }

  function fmtTime(ts) {
    if (!ts) return "—";
    return new Date(ts).toLocaleString("vi-VN", { hour12: false });
  }

  function titleCaseName(s) {
    return String(s || "")
      .trim()
      .replace(/\s+/g, " ")
      .split(" ")
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ""))
      .join(" ");
  }

  function populateAdminExamFilter(records) {
    const sel = $("lbExamFilter");
    if (sel) {
      const prev = sel.value;
      const codes = Array.from(new Set(records.map((r) => r.examCode).filter(Boolean))).sort();
      sel.innerHTML = `<option value="">Tất cả mã đề</option>` + codes.map((c) => `<option value="${escapeHtml(c)}">Mã đề ${escapeHtml(c)}</option>`).join("");
      sel.value = codes.includes(prev) ? prev : "";
    }
    const clsSel = $("lbClassFilter");
    if (clsSel) {
      const prevC = clsSel.value;
      const classes = Array.from(new Set(records.map((r) => r.className.trim()).filter(Boolean))).sort();
      clsSel.innerHTML = `<option value="">Tất cả lớp</option>` + classes.map((c) => `<option value="${escapeHtml(c)}">Lớp ${escapeHtml(c)}</option>`).join("");
      clsSel.value = classes.includes(prevC) ? prevC : "";
    }
  }

  function getFilteredLeaderboardRecords() {
    const all = window.AppStorage.getRecords();
    const q = ($("lbSearchInput")?.value || "").trim().toLowerCase();
    const clsF = ($("lbClassFilter")?.value || "").trim().toLowerCase();
    const examF = $("lbExamFilter")?.value || "";
    const dateF = $("lbDateFilter")?.value || "";
    const bestOnly = Boolean($("lbBestOnlyToggle")?.checked);
    const sortBy = $("lbSortSelect")?.value || "score_desc";

    const toLocalYmd = (ts) => {
      if (!ts) return "";
      const d = new Date(ts);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };

    let list = all.filter((r) => {
      const matchQ = !q || r.name.toLowerCase().includes(q) || r.className.toLowerCase().includes(q);
      const matchC = !clsF || r.className.trim().toLowerCase() === clsF;
      const matchE = !examF || r.examCode === examF;
      const matchD = !dateF || toLocalYmd(r.timestamp) === dateF;
      return matchQ && matchC && matchE && matchD;
    });

    if (bestOnly) {
      const bestMap = new Map();
      list.forEach((r) => {
        const key = `${r.name.trim().toLowerCase()}__${r.className.trim().toLowerCase()}`;
        const cur = bestMap.get(key);
        if (!cur) {
          bestMap.set(key, { ...r, _attemptsCount: 1 });
        } else {
          cur._attemptsCount++;
          if (Number(r.score) > Number(cur.score) || (Number(r.score) === Number(cur.score) && r.durationSec < cur.durationSec)) {
            bestMap.set(key, { ...r, _attemptsCount: cur._attemptsCount });
          }
        }
      });
      list = Array.from(bestMap.values());
    }

    if (sortBy === "time_desc") {
      list.sort((a, b) => Number(b.timestamp || 0) - Number(a.timestamp || 0));
    } else if (sortBy === "name_asc") {
      list.sort((a, b) => titleCaseName(a.name).localeCompare(titleCaseName(b.name), "vi"));
    } else {
      list.sort((a, b) => Number(b.score) - Number(a.score) || a.durationSec - b.durationSec);
    }
    return list;
  }

  function renderLeaderboardRows() {
    const filtered = getFilteredLeaderboardRecords();

    // KPI Cards
    $("kpiTotal").textContent = String(filtered.length);
    const avg = filtered.length ? (filtered.reduce((s, r) => s + Number(r.score), 0) / filtered.length).toFixed(2) : "0.00";
    const max = filtered.length ? Math.max(...filtered.map((r) => Number(r.score))).toFixed(2) : "0.00";
    $("kpiAvg").textContent = avg;
    $("kpiMax").textContent = max;

    // Biểu đồ Phổ điểm (Yếu < 5 | TB 5–6.49 | Khá 6.5–7.99 | Giỏi >= 8)
    const distEl = $("scoreDistChart");
    if (distEl) {
      if (!filtered.length) {
        distEl.style.display = "none";
      } else {
        const n = filtered.length;
        const cLow = filtered.filter((r) => Number(r.score) < 5).length;
        const cAvg = filtered.filter((r) => Number(r.score) >= 5 && Number(r.score) < 6.5).length;
        const cMid = filtered.filter((r) => Number(r.score) >= 6.5 && Number(r.score) < 8).length;
        const cHi = filtered.filter((r) => Number(r.score) >= 8).length;
        const cols = [
          { lbl: "Yếu (<5)", cnt: cLow, color: "#ef4444" },
          { lbl: "TB (5–6.4)", cnt: cAvg, color: "#f59e0b" },
          { lbl: "Khá (6.5–7.9)", cnt: cMid, color: "#3b82f6" },
          { lbl: "Giỏi (≥8)", cnt: cHi, color: "#22c55e" }
        ];
        distEl.style.display = "grid";
        distEl.innerHTML = cols.map((c) => {
          const pct = Math.round((c.cnt / n) * 100);
          return `<div class="dist-col"><div class="dist-col-top"><span>${c.lbl}</span><span style="color:${c.color};">${c.cnt} (${pct}%)</span></div><div class="dist-bar-track"><div class="dist-bar-fill" style="width:${pct}%;background:${c.color};"></div></div></div>`;
        }).join("");
      }
    }

    // Phân tích câu sai nhiều nhất (Item Analysis)
    const iaBar = $("itemAnalysisBar");
    if (iaBar) {
      const missCounts = {};
      let withDetail = 0;
      filtered.forEach((r) => {
        if (Array.isArray(r.wrongIds) && r.wrongIds.length) {
          withDetail++;
          r.wrongIds.forEach((q) => { missCounts[q] = (missCounts[q] || 0) + 1; });
        }
      });
      const topMissed = Object.entries(missCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
      if (topMissed.length) {
        iaBar.style.display = "block";
        iaBar.innerHTML = `📉 <b>Top câu sai nhiều nhất</b> (${withDetail} bài có chi tiết): ` +
          topMissed.map(([q, cnt]) => `<span class="pill-badge" style="margin-left:6px;padding:2px 8px;border-color:var(--danger);color:var(--danger);">Câu ${escapeHtml(q)} (${cnt} lượt)</span>`).join("");
      } else {
        iaBar.style.display = "none";
      }
    }

    const body = $("leaderboardBody");
    if (!filtered.length) {
      body.innerHTML = `<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:18px;">Chưa có dữ liệu phù hợp.</td></tr>`;
      return;
    }
    body.innerHTML = filtered.map((r, i) => {
      const dur = `${Math.floor(r.durationSec / 60)}p${r.durationSec % 60}s`;
      const sc = Number(r.score);
      const scCls = sc >= 8 ? "score-hi" : sc >= 6.5 ? "score-mid" : sc >= 5 ? "score-avg" : "score-low";
      const attemptsBadge = r._attemptsCount > 1 ? ` <small style="color:var(--text-muted);">(${r._attemptsCount} lượt)</small>` : "";
      const tabCell = (r.tabSwitches || 0) > 0 ? `<span class="tab-warn">⚠️ ${r.tabSwitches}</span>` : `<span style="color:var(--text-muted);">0</span>`;
      const essayBtn = (r.essayImages && r.essayImages.length)
        ? `<button type="button" class="btn btn-blue" style="padding:4px 8px;font-size:12px;margin-right:4px;" data-essay-id="${escapeHtml(r.id)}">📷 TL (${r.essayImages.length})</button>`
        : "";
      return `
        <tr>
          <td>${i + 1}</td>
          <td><button type="button" class="student-link-btn" data-sd-id="${escapeHtml(r.id)}" title="Bấm xem chi tiết bài làm">${escapeHtml(titleCaseName(r.name))}</button>${attemptsBadge}</td>
          <td>${escapeHtml(r.className)}</td>
          <td><span class="code-chip">Đề ${escapeHtml(r.examCode)}</span></td>
          <td><span class="score-pill ${scCls}">${sc.toFixed(2)}</span>${r.essayScore ? ` <small style="color:var(--accent-bright);">(+${r.essayScore} TL)</small>` : ""}</td>
          <td>${tabCell}</td>
          <td style="font-size:12.5px;color:var(--text-muted);">${fmtTime(r.timestamp)}</td>
          <td style="white-space:nowrap;">${dur}</td>
          <td style="white-space:nowrap;">${essayBtn}<button type="button" class="btn btn-danger" style="padding:4px 9px;font-size:12px;" data-del-id="${escapeHtml(r.id)}">Xóa</button></td>
        </tr>
      `;
    }).join("");
    body.querySelectorAll("[data-essay-id]").forEach((btn) => {
      btn.onclick = () => openEssayGradeModal(btn.dataset.essayId);
    });
    body.querySelectorAll("[data-sd-id]").forEach((btn) => {
      btn.onclick = () => openStudentDetailModal(btn.dataset.sdId);
    });
    body.querySelectorAll("[data-del-id]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.delId;
        showConfirm("Xóa bài làm", "Bạn có chắc chắn muốn xóa bản ghi điểm này khỏi hệ thống?", async () => {
          const res = await window.AppStorage.deleteResult(id);
          if (res?.error) {
            if (res.error === "RLS_OR_EXPIRED" || res.error.includes("401")) {
              window.AppStorage.adminSignOut();
              isAdmin = false;
              showMessage("Phiên đăng nhập hết hạn", "🔒 Phiên Giáo viên đã hết hạn (sau 1 giờ). Bấm ⚙️ đăng nhập lại bằng Email + Mật khẩu rồi xóa lại!");
            } else {
              showMessage("Lỗi xóa bài", "❌ " + res.error);
            }
            return;
          }
          openLeaderboard();
        });
      };
    });
  }

  function openStudentDetailModal(recordId) {
    const r = window.AppStorage.getRecords().find((x) => x.id === recordId);
    if (!r) return;
    $("sdTitle").textContent = `📝 Chi tiết bài làm — ${titleCaseName(r.name)} (${r.className})`;
    $("sdMeta").textContent = `Mã đề ${r.examCode} • Điểm: ${Number(r.score).toFixed(2)}đ • Làm bài: ${Math.floor(r.durationSec / 60)}p${r.durationSec % 60}s • Rời tab: ${r.tabSwitches || 0}`;
    const wrongs = Array.isArray(r.wrongIds) ? r.wrongIds : [];
    const ua = r.userAnswers;
    let html = `<div style="margin-bottom:12px;"><b>Các câu làm sai (${wrongs.length}):</b> ${
      wrongs.length
        ? wrongs.map((q) => `<span class="pill-badge" style="margin:3px;border-color:var(--danger);color:var(--danger);">Câu ${escapeHtml(q)}</span>`).join("")
        : `<span style="color:var(--accent-bright);">Không có câu sai (hoặc bài nộp cũ chưa lưu chi tiết)</span>`
    }</div>`;
    if (ua && typeof ua === "object") {
      const p1List = Object.entries(ua.p1 || {}).map(([k, v]) => `<span><b>${escapeHtml(k)}</b>: ${escapeHtml(v)}</span>`).join(" • ");
      const p3List = Object.entries(ua.p3 || {}).map(([k, v]) => `<span><b>${escapeHtml(k)}</b>: ${escapeHtml(v || "—")}</span>`).join(" • ");
      html += `<div style="background:var(--surface-2);padding:12px;border-radius:10px;border:1px solid var(--border);font-size:13px;">
        <div><b>Phần I đã chọn:</b> ${p1List || "—"}</div>
        <div style="margin-top:6px;"><b>Phần III đã nhập:</b> ${p3List || "—"}</div>
      </div>`;
    }
    $("sdBody").innerHTML = html;
    $("studentDetailModal").style.display = "flex";
  }

  function openQrModal() {
    const studentUrl = window.location.origin + window.location.pathname;
    $("qrImg").src = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(studentUrl)}`;
    $("qrLinkText").textContent = studentUrl;
    $("qrModal").style.display = "flex";
  }

  function openLeaderboard() {
    const sess = window.AppStorage.getAdminSession();
    if (sess?.email && $("lbStorageBadge")) {
      $("lbStorageBadge").textContent = `☁️ Supabase • GV: ${sess.email}`;
    }
    populateAdminExamFilter(window.AppStorage.getRecords());
    renderLeaderboardRows();
    $("leaderboardModal").style.display = "flex";
  }

  function openRubric() {
    const records = window.AppStorage.getRecords().sort((a, b) => a.timestamp - b.timestamp);
    const map = new Map();
    records.forEach((r) => {
      const key = `${r.name.toLowerCase()}__${r.className.toLowerCase()}`;
      if (!map.has(key)) map.set(key, { name: r.name, className: r.className, attempts: [], exams: new Set(), maxScale: 10 });
      const st = map.get(key);
      st.attempts.push(Number(r.score));
      st.exams.add(r.examCode);
    });

    const body = $("rubricBody");
    const list = Array.from(map.values());
    if (!list.length) {
      body.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:18px;">Chưa có dữ liệu đánh giá.</td></tr>`;
    } else {
      body.innerHTML = list.map((st) => {
        const avg = (st.attempts.reduce((a, b) => a + b, 0) / st.attempts.length).toFixed(2);
        const max = Math.max(...st.attempts).toFixed(2);
        const delta = st.attempts.length > 1 ? (st.attempts[st.attempts.length - 1] - st.attempts[0]).toFixed(2) : "0.00";
        const pct = Number(avg) / (st.maxScale || 7);
        const badge = pct >= 0.85 ? ["Xuất sắc", "rubric-xs"] : pct >= 0.7 ? ["Khá", "rubric-k"] : pct >= 0.5 ? ["Đạt", "rubric-d"] : ["Cần cố gắng", "rubric-cd"];
        return `
          <tr>
            <td><b>${escapeHtml(st.name)}</b></td>
            <td>${escapeHtml(st.className)}</td>
            <td>${st.attempts.length} lượt • ${st.exams.size} đề</td>
            <td>${Number(delta) >= 0 ? "+" : ""}${delta}đ</td>
            <td>TB: ${avg} / Max: ${max}</td>
            <td><span class="rubric-badge ${badge[1]}">${badge[0]}</span></td>
          </tr>
        `;
      }).join("");
    }
    $("rubricModal").style.display = "flex";
  }

  async function regradeAllVisible() {
    const records = window.AppStorage.getRecords();
    const withAns = records.filter((r) => r.userAnswers && typeof r.userAnswers === "object");
    if (!withAns.length) {
      showMessage("Chấm lại cả lớp", "Chưa có bài nộp nào lưu chi tiết đáp án (tính năng áp dụng cho các bài nộp từ thời điểm cập nhật này trở đi).");
      return;
    }
    const btn = $("regradeAllBtn");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ Đang chấm lại..."; }
    let updated = 0, skipped = 0;
    try {
      for (const r of withAns) {
        const code = String(r.examCode || "");
        let ex = window.CUSTOM_EXAMS?.[code];
        if (!ex && /^\d+$/.test(code)) {
          const idx = Number(code) - 101;
          if (idx >= 0 && idx < (window.ExamGenerator?.TOTAL_EXAMS || 24)) {
            ex = window.ExamGenerator.getExamByIndex(idx);
          }
        }
        if (!ex?.items?.length) { skipped++; continue; }
        const res = gradeExam(ex.items, r.userAnswers);
        const newTotal = Math.round((res.total + Number(r.essayScore || 0)) * 100) / 100;
        if (newTotal !== Number(r.score) || JSON.stringify(res.wrongIds) !== JSON.stringify(r.wrongIds || [])) {
          await window.AppStorage.updateRecordScore(r.id, newTotal, res.wrongIds);
          updated++;
        }
      }
      renderLeaderboardRows();
      showMessage("Hoàn tất chấm lại", `✅ Đã kiểm tra ${withAns.length} bài có lưu đáp án:\n• Cập nhật điểm mới: ${updated} bài\n• Bỏ qua (không tìm thấy mã đề): ${skipped} bài`);
    } catch (err) {
      showMessage("Lỗi chấm lại", "❌ " + (err.message || err));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "🔄 Chấm lại cả lớp"; }
    }
  }

  function loadXLSX() {
    return new Promise((resolve, reject) => {
      if (window.XLSX) return resolve(window.XLSX);
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
      s.onload = () => resolve(window.XLSX);
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function exportExcel() {
    const records = getFilteredLeaderboardRecords();
    if (!records.length) {
      showMessage("Xuất Excel", "Chưa có dữ liệu bài làm để xuất!");
      return;
    }
    try {
      const XLSX = await loadXLSX();
      const rows = records.map((r, i) => ({
        "Hạng": i + 1,
        "Họ tên": titleCaseName(r.name),
        "Lớp": r.className,
        "Mã đề": r.examCode,
        "Điểm": Number(r.score).toFixed(2),
        "Rời tab": r.tabSwitches || 0,
        "Thời gian làm (giây)": r.durationSec,
        "Thời điểm nộp": fmtTime(r.timestamp)
      }));
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(rows);
      XLSX.utils.book_append_sheet(wb, ws, "BangDiem");

      // Sheet 2: Báo cáo Phổ điểm & Top câu sai nhiều nhất cho Tổ chuyên môn
      const n = records.length;
      const avg = (records.reduce((s, r) => s + Number(r.score), 0) / n).toFixed(2);
      const max = Math.max(...records.map((r) => Number(r.score))).toFixed(2);
      const cLow = records.filter((r) => Number(r.score) < 5).length;
      const cAvg = records.filter((r) => Number(r.score) >= 5 && Number(r.score) < 6.5).length;
      const cMid = records.filter((r) => Number(r.score) >= 6.5 && Number(r.score) < 8).length;
      const cHi = records.filter((r) => Number(r.score) >= 8).length;
      const missCounts = {};
      records.forEach((r) => (r.wrongIds || []).forEach((q) => { missCounts[q] = (missCounts[q] || 0) + 1; }));
      const topMissed = Object.entries(missCounts).sort((a, b) => b[1] - a[1]).slice(0, 10);

      const summaryRows = [
        { "Hạng mục": "Tổng số bài", "Giá trị": n, "Tỷ lệ": "100%" },
        { "Hạng mục": "Điểm trung bình", "Giá trị": avg, "Tỷ lệ": "" },
        { "Hạng mục": "Điểm cao nhất", "Giá trị": max, "Tỷ lệ": "" },
        { "Hạng mục": "Giỏi (≥ 8,0)", "Giá trị": cHi, "Tỷ lệ": `${Math.round((cHi / n) * 100)}%` },
        { "Hạng mục": "Khá (6,5 – 7,9)", "Giá trị": cMid, "Tỷ lệ": `${Math.round((cMid / n) * 100)}%` },
        { "Hạng mục": "Trung bình (5,0 – 6,4)", "Giá trị": cAvg, "Tỷ lệ": `${Math.round((cAvg / n) * 100)}%` },
        { "Hạng mục": "Yếu (< 5,0)", "Giá trị": cLow, "Tỷ lệ": `${Math.round((cLow / n) * 100)}%` },
        ...topMissed.map(([q, cnt]) => ({ "Hạng mục": `Câu sai nhiều: Câu ${q}`, "Giá trị": `${cnt} lượt sai`, "Tỷ lệ": `${Math.round((cnt / n) * 100)}%` }))
      ];
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), "BaoCaoThongKe");
      XLSX.writeFile(wb, `BaoCao_KetQua_Toan_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (e) {
      showMessage("Lỗi xuất Excel", "Không thể tải thư viện SheetJS. Vui lòng kiểm tra kết nối mạng.");
    }
  }

  // =========================================================================
  // 6B. QUẢN LÝ KHO ĐỀ & NHẬP FILE PDF / DOCX / JSON (ADMIN)
  // =========================================================================
  let pendingImportedBundle = null;

  function loadScriptOnce(src, globalCheck) {
    return new Promise((resolve, reject) => {
      if (globalCheck()) return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => resolve();
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  // Parser chuẩn OLM (Bản Giáo Viên .docx -> HTML từ mammoth.convertToHtml)
  // Tự động nhận diện: Khối 10/11/12, [NB]/[TH]/[VD]/[TL], đáp án gạch chân <u>A.</u>/<u>a)</u>,
  // Trả lời: [[...]], lời giải [HDG], hình ảnh <img> và bảng biểu <table>.
  function parseOlmDocxHtml(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const fullText = (doc.body.textContent || "").normalize("NFC");

    // Tự động nhận diện khối lớp từ tiêu đề file Word
    let detectedGrade = $("importGradeSelect")?.value || "12";
    const gradeMatch = fullText.match(/L[ỚO]P\s*(10|11|12)/i);
    if (gradeMatch) {
      detectedGrade = gradeMatch[1];
      if ($("importGradeSelect")) $("importGradeSelect").value = detectedGrade;
    }

    const nodes = Array.from(doc.body.children);
    let currentPart = 1;
    const items = [];
    let cur = null;
    let inHdg = false;

    const flushCur = () => {
      if (!cur) return;
      if (cur.part === 1) {
        while (cur.options.length < 4) cur.options.push("...");
        // Dự phòng: nếu file Word không gạch chân đáp án -> tự đọc "Chọn A/B/C/D" từ [HDG]
        if (!cur._hasUnderlineAns && cur.solution) {
          const solTxt = cur.solution.replace(/<[^>]+>/g, " ");
          const cm = solTxt.match(/Chọn\s+([A-D])\b/i);
          if (cm) { cur.answer = cm[1].toUpperCase(); cur._hasUnderlineAns = true; }
        }
        cur._ansDetected = Boolean(cur._hasUnderlineAns);
        delete cur._hasUnderlineAns;
      }
      if (cur.part === 2) {
        const ls = ["a", "b", "c", "d"];
        while (cur.statements.length < 4) {
          cur.statements.push({ letter: ls[cur.statements.length], text: "..." });
          cur.answer.push("S");
        }
        // Dự phòng: nếu file Word không gạch chân a)/b)/c)/d) -> tự đọc "a) Đúng / Sai" từ [HDG]
        if (cur.answer.every((v) => v === "S") && cur.solution) {
          const solTxt = cur.solution.replace(/<[^>]+>/g, " ");
          ls.forEach((l, idx) => {
            const sm = solTxt.match(new RegExp(`\\b${l}\\)\\s*(Đúng|Sai)`, "i"));
            if (sm) cur.answer[idx] = /^đ/i.test(sm[1]) ? "Đ" : "S";
          });
        }
      }
      items.push(cur);
      cur = null;
      inHdg = false;
    };

    const levelMap = { NB: "Nhận biết", TH: "Thông hiểu", VD: "Vận dụng", VDC: "Vận dụng cao" };

    for (const el of nodes) {
      const rawTxt = (el.textContent || "").normalize("NFC").replace(/\u00a0/g, " ").trim();
      const elHtml = el.tagName === "TABLE"
        ? `<div class="table-center-row">${el.outerHTML.replace("<table", '<table class="sgk-table"')}</div>`
        : el.innerHTML;

      if (!rawTxt && !el.querySelector("img")) continue;

      // Dừng khi gặp PHỤ LỤC / HẾT
      if (/^(PHỤ LỤC|[-–—\s]*HẾT[-–—\s]*)/i.test(rawTxt)) {
        flushCur();
        break;
      }

      // Nhận diện PHẦN I / II / III / IV hoặc tiêu đề TỰ LUẬN đứng riêng
      const pm = rawTxt.match(/^PH[ẦA]N\s+(IV|III|II|I)\b/i);
      if (pm) {
        flushCur();
        currentPart = { I: 1, II: 2, III: 3, IV: 4 }[pm[1].toUpperCase()] || 1;
        continue;
      }
      if (/^(?:[A-Z]\.|[IVX]+\.)?\s*T[ỰU]\s+LU[ẬA]N\b/i.test(rawTxt)) {
        flushCur();
        currentPart = 4;
        continue;
      }

      // Nhận diện bắt đầu Câu/Bài hỏi mới: "Câu 1. [NB] ...", "Câu 5 (1,0 điểm).", hoặc "Bài 1."
      const qm = rawTxt.match(/^(?:Câu|Bài)\s*0*(\d+)(?:\s*\([^)]*\))?\s*[\.\:]\s*(.*)/i);
      if (qm) {
        flushCur();
        const qNum = Number(qm[1]);
        const lvlM = rawTxt.match(/\[(NB|TH|VD|VDC)\]/i);
        const level = lvlM ? (levelMap[lvlM[1].toUpperCase()] || lvlM[1]) : (currentPart === 4 ? "Tự luận" : "Toán học");
        const cleanHtml = elHtml
          .replace(/__OLM_OK__/g, "")
          .replace(/^(\s*<[^>]+>)*\s*(?:Câu|Bài)\s*0*\d+(?:\s*\([^)]*\))?\s*[\.\:]\s*/i, "")
          .replace(/\[(NB|TH|VD|VDC|TF|TL)\]/gi, "")
          .replace(/^(\s*<\/(strong|b|em|i|span|u)>)+/gi, "")
          .trim();

        cur = {
          id: `p${currentPart}_${qNum}_${items.length}`,
          part: currentPart,
          qNum,
          level,
          topic: `Toán ${detectedGrade}`,
          text: currentPart === 4 ? `<b>Câu ${qNum}:</b> ${cleanHtml}` : cleanHtml,
          options: [],
          statements: [],
          answer: currentPart === 2 ? [] : (currentPart === 1 ? "A" : "0"),
          solution: ""
        };
        inHdg = false;
        continue;
      }

      if (!cur) continue;

      // Nhận diện [HDG] (Lời giải chi tiết)
      if (/^\[HDG\]/i.test(rawTxt)) {
        inHdg = true;
        cur.solution = elHtml.replace(/\[HDG\]\s*/i, "").trim();
        continue;
      }
      if (inHdg) {
        cur.solution += `<br>${elHtml}`;
        continue;
      }

      // Phần III: Trả lời: [[9]]
      const ansShort = rawTxt.match(/^Trả lời\s*:\s*\[\[\s*([^\]]+)\s*\]\]/i);
      if (ansShort && cur.part === 3) {
        cur.answer = ansShort[1].trim();
        continue;
      }

      // Phần I: Phương án A. B. C. D. (hỗ trợ cả 4 dòng riêng, 2 dòng A-B / C-D, hoặc cả 4 trên 1 dòng!)
      const cleanRaw = rawTxt.replace(/__OLM_OK__/g, "").trim();
      if (cur.part === 1 && /^[A-D]\.\s*/.test(cleanRaw)) {
        const chunks = elHtml
          .split(/(?=(?:<(?:strong|b|u|span)[^>]*>\s*)*(?:__OLM_OK__)?\s*[A-D]\.\s*)/g)
          .map((s) => s.trim())
          .filter((s) => /^[<\s]*(?:<(?:strong|b|u|span)[^>]*>\s*)*(?:__OLM_OK__)?\s*[A-D]\./.test(s));
        for (const ch of chunks) {
          const chTxt = ch.replace(/<[^>]+>/g, "").replace(/__OLM_OK__/g, "").trim();
          const lm = chTxt.match(/^([A-D])\.\s*(.*)/);
          if (!lm) continue;
          const letter = lm[1];
          const isCorrect = ch.includes("__OLM_OK__") || /<u>[^<]*[A-D]\.?[^<]*<\/u>/i.test(ch);
          if (isCorrect) { cur.answer = letter; cur._hasUnderlineAns = true; }
          const optHtml = ch
            .replace(/__OLM_OK__/g, "")
            .replace(/^(\s*<[^>]+>)*\s*[A-D]\.\s*(<\/[^>]+>\s*)*/i, "")
            .replace(/^(\s*<\/(strong|b|em|i|span|u)>)+/gi, "")
            .trim();
          cur.options.push(optHtml || lm[2]);
        }
        continue;
      }

      // Phần II: Mệnh đề a) [NB]#... (nhận diện gạch chân <w:u> qua __OLM_OK__ hoặc <u> = Đúng)
      const stM = cleanRaw.match(/^([a-d])\)\s*(.*)/);
      if (stM && cur.part === 2) {
        const letter = stM[1];
        const isTrue = elHtml.includes("__OLM_OK__") || /<u>[^<]*[a-d]\)?[^<]*<\/u>/i.test(elHtml);
        const stHtml = elHtml
          .replace(/__OLM_OK__/g, "")
          .replace(/^(\s*<[^>]+>)*\s*[a-d]\)\s*(<\/[^>]+>\s*)*/i, "")
          .replace(/\[(NB|TH|VD|VDC)\]\s*#?\s*/gi, "")
          .replace(/^(\s*<\/(strong|b|em|i|span|u)>)+/gi, "")
          .replace(/^#\s*/, "")
          .trim();
        cur.statements.push({ letter, text: stHtml || stM[2] });
        cur.answer.push(isTrue ? "Đ" : "S");
        continue;
      }

      // Nội dung tiếp nối của đề bài (hình ảnh, bảng biểu, đoạn văn tiếp theo)
      cur.text += `<br>${elHtml}`;
    }

    flushCur();
    const hasPart4 = items.some((it) => it.part === 4);
    return { items, grade: detectedGrade, hasPart4, maxScore: 10 };
  }

  function renderCustomBundlesTable() {
    const body = $("customBundlesBody");
    const list = window.AppStorage.getCustomBundles();
    if (!list.length) {
      body.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:14px;">Chưa có bộ đề nào được nhập thêm.</td></tr>`;
      return;
    }
    body.innerHTML = list.map((b) => {
      const s = b.settings || { active: true, limitOneAttempt: false, hideSolutions: false };
      return `
      <tr>
        <td><b>${escapeHtml(b.title)}</b><div style="font-size:11.5px;color:var(--text-muted);">Khối ${escapeHtml(b.grade || "12")}</div></td>
        <td>${b.count || b.exams?.length || 1} mã</td>
        <td>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="btn-chip ${s.active !== false ? "" : "active"}" data-toggle-bundle="${escapeHtml(b.bundleId)}" data-key="active">${s.active !== false ? "👁️ Đang hiện" : "🙈 Đã ẩn"}</button>
            <button type="button" class="btn-chip ${s.limitOneAttempt ? "active" : ""}" data-toggle-bundle="${escapeHtml(b.bundleId)}" data-key="limitOneAttempt">1️⃣ 1 lượt</button>
            <button type="button" class="btn-chip ${s.hideSolutions ? "active" : ""}" data-toggle-bundle="${escapeHtml(b.bundleId)}" data-key="hideSolutions">🔒 Ẩn lời giải</button>
          </div>
        </td>
        <td>
          <button type="button" class="btn btn-amber" style="padding:4px 7px;font-size:12px;margin-right:4px;" data-cfg-bundle="${escapeHtml(b.bundleId)}" title="Cài đặt Thời gian, Mật khẩu, Giờ mở/đóng">⚙️ Ca thi</button>
          <button type="button" class="btn btn-blue" style="padding:4px 8px;font-size:12px;margin-right:4px;" data-edit-ans="${escapeHtml(b.bundleId)}">✏️ Đáp án</button>
          <button type="button" class="btn btn-danger" style="padding:4px 9px;font-size:12px;" data-del-bundle="${escapeHtml(b.bundleId)}">Xóa</button>
        </td>
      </tr>
    `;
    }).join("");
    body.querySelectorAll("[data-toggle-bundle]").forEach((btn) => {
      btn.onclick = async () => {
        const bId = btn.dataset.toggleBundle;
        const key = btn.dataset.key;
        const cur = list.find((x) => x.bundleId === bId)?.settings || { active: true, limitOneAttempt: false, hideSolutions: false };
        await window.AppStorage.updateBundleSettings(bId, { [key]: !cur[key] });
        renderCustomBundlesTable();
        populateExamSelector();
      };
    });
    body.querySelectorAll("[data-cfg-bundle]").forEach((btn) => {
      btn.onclick = () => openExamSettingsModal(btn.dataset.cfgBundle);
    });
    body.querySelectorAll("[data-edit-ans]").forEach((btn) => {
      btn.onclick = () => openAnswerEditor(btn.dataset.editAns);
    });
    body.querySelectorAll("[data-del-bundle]").forEach((btn) => {
      btn.onclick = async () => {
        btn.disabled = true;
        const res = await window.AppStorage.deleteCustomBundle(btn.dataset.delBundle);
        if (res?.error) {
          btn.disabled = false;
          if (res.error === "RLS_OR_EXPIRED" || res.error.includes("401")) {
            window.AppStorage.adminSignOut();
            isAdmin = false;
            showMessage("Cần đăng nhập lại", "🔒 Phiên đăng nhập Giáo viên đã hết hạn (hoặc thiếu quyền DELETE). Bấm ⚙️ để đăng nhập lại bằng Email + Mật khẩu Giáo viên rồi bấm Xóa lại!");
          } else {
            showMessage("Lỗi xóa đề", "❌ " + res.error);
          }
          return;
        }
        if (res?.removed?.exams && window.CUSTOM_EXAMS) {
          res.removed.exams.forEach((ex) => { delete window.CUSTOM_EXAMS[String(ex.code)]; });
        }
        renderCustomBundlesTable();
        populateExamSelector();
      };
    });
  }

  function openExamManager() {
    pendingImportedBundle = null;
    $("importExamFile").value = "";
    $("importPreviewStatus").textContent = "";
    $("saveImportedBundleBtn").disabled = true;
    renderCustomBundlesTable();
    $("examManagerModal").style.display = "flex";
  }

  // Nén ảnh base64 trong file .docx (max 800px, JPEG 0.78) để lưu Supabase nhẹ và tải nhanh trên 4G
  async function compressDocxHtmlImages(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const imgs = Array.from(doc.querySelectorAll("img[src^='data:image/']"));
    await Promise.all(imgs.map((img) => new Promise((resolve) => {
      const i = new Image();
      i.onload = () => {
        const maxW = 800;
        const scale = i.width > maxW ? maxW / i.width : 1;
        const c = document.createElement("canvas");
        c.width = Math.round(i.width * scale);
        c.height = Math.round(i.height * scale);
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(i, 0, 0, c.width, c.height);
        const compressedDataUrl = c.toDataURL("image/jpeg", 0.78);
        window.AppStorage.uploadExamImage(compressedDataUrl, `fig_${imgs.indexOf(img)}.jpg`).then((finalUrl) => {
          img.src = finalUrl;
          img.classList.add("sgk-fig-img");
          resolve();
        });
      };
      i.onerror = resolve;
      i.src = img.src;
    })));
    return doc.body.innerHTML;
  }

  // Chuyển đổi toàn bộ Word Equation (OMML <m:oMath>) trong file .docx sang LaTeX ($...$)
  // trước khi đưa qua mammoth.js để không bị mất công thức toán học!
  function ommlNodeToLatex(node) {
    if (!node) return "";
    if (node.nodeType === 3) return node.nodeValue || "";
    const tag = (node.localName || node.nodeName || "").toLowerCase();
    const kids = () => Array.from(node.childNodes).map(ommlNodeToLatex).join("");
    const findChild = (name) => Array.from(node.childNodes).find((c) => (c.localName || "").toLowerCase() === name);

    const symMap = {
      "≤": "\\le ", "≥": "\\ge ", "≠": "\\ne ", "±": "\\pm ", "∓": "\\mp ",
      "×": "\\times ", "·": "\\cdot ", "⋅": "\\cdot ", "÷": "\\div ",
      "→": "\\to ", "⇒": "\\Rightarrow ", "⇔": "\\Leftrightarrow ", "∞": "\\infty ",
      "°": "^\\circ", "π": "\\pi ", "α": "\\alpha ", "β": "\\beta ", "γ": "\\gamma ",
      "Δ": "\\Delta ", "∈": "\\in ", "∉": "\\notin ", "⊂": "\\subset ", "∪": "\\cup ", "∩": "\\cap ",
      "∅": "\\emptyset ", "∀": "\\forall ", "∃": "\\exists ", "⊥": "\\perp ", "∥": "\\parallel ",
      "ℝ": "\\mathbb{R}", "ℕ": "\\mathbb{N}", "ℤ": "\\mathbb{Z}", "ℚ": "\\mathbb{Q}", "≈": "\\approx "
    };

    if (tag === "t") {
      return (node.textContent || "").replace(/[≤≥≠±∓×·⋅÷→⇒⇔∞°παβγΔ∈∉⊂∪∩∅∀∃⊥∥ℝℕℤℚ≈]/g, (ch) => symMap[ch] || ch);
    }
    if (tag === "f") {
      return `\\dfrac{${ommlNodeToLatex(findChild("num"))}}{${ommlNodeToLatex(findChild("den"))}}`;
    }
    if (tag === "ssup") {
      return `{${ommlNodeToLatex(findChild("e"))}}^{${ommlNodeToLatex(findChild("sup"))}}`;
    }
    if (tag === "ssub") {
      return `{${ommlNodeToLatex(findChild("e"))}}_{${ommlNodeToLatex(findChild("sub"))}}`;
    }
    if (tag === "ssubsup") {
      return `{${ommlNodeToLatex(findChild("e"))}}_{${ommlNodeToLatex(findChild("sub"))}}^{${ommlNodeToLatex(findChild("sup"))}}`;
    }
    if (tag === "rad") {
      const deg = ommlNodeToLatex(findChild("deg")).trim();
      const base = ommlNodeToLatex(findChild("e"));
      return deg ? `\\sqrt[${deg}]{${base}}` : `\\sqrt{${base}}`;
    }
    if (tag === "acc") {
      const chrEl = node.getElementsByTagNameNS("*", "chr")[0];
      const chr = chrEl?.getAttribute("m:val") || chrEl?.getAttribute("val") || "";
      const base = ommlNodeToLatex(findChild("e")).trim();
      if (chr === "\u20D7" || chr === "→" || chr === "\u2192") {
        return base.length > 1 ? `\\overrightarrow{${base}}` : `\\vec{${base}}`;
      }
      if (chr === "\u0304" || chr === "¯") return `\\overline{${base}}`;
      if (chr === "\u0302" || chr === "^") return `\\widehat{${base}}`;
      return `\\overrightarrow{${base}}`;
    }
    if (tag === "d") {
      const dPr = findChild("dpr");
      const begEl = dPr?.getElementsByTagNameNS("*", "begChr")[0];
      const endEl = dPr?.getElementsByTagNameNS("*", "endChr")[0];
      const beg = begEl ? (begEl.getAttribute("m:val") ?? begEl.getAttribute("val") ?? "(") : "(";
      const end = endEl ? (endEl.getAttribute("m:val") ?? endEl.getAttribute("val") ?? ")") : ")";
      const eNodes = Array.from(node.childNodes).filter((c) => (c.localName || "").toLowerCase() === "e");
      const inner = eNodes.map(ommlNodeToLatex).join(", ");
      // Hệ phương trình / bất phương trình (dấu { mở, không đóng)
      if (beg === "{" && (!end || end === "")) {
        return `\\begin{cases} ${inner} \\end{cases}`;
      }
      const escD = (ch) => (ch === "{" ? "\\{" : ch === "}" ? "\\}" : ch === "" ? "." : ch);
      return `\\left${escD(beg)}${inner}\\right${escD(end)}`;
    }
    if (tag === "eqarr") {
      const rows = Array.from(node.childNodes).filter((c) => (c.localName || "").toLowerCase() === "e").map(ommlNodeToLatex);
      return rows.join(" \\\\ ");
    }
    if (tag === "m") {
      const rows = Array.from(node.childNodes)
        .filter((c) => (c.localName || "").toLowerCase() === "mr")
        .map((mr) => Array.from(mr.childNodes).filter((c) => (c.localName || "").toLowerCase() === "e").map(ommlNodeToLatex).join(" & "));
      return rows.join(" \\\\ ");
    }
    if (tag === "rpr" || tag === "fpr" || tag === "dpr" || tag === "accpr" || tag === "radpr" || tag === "ctrlpr") {
      return "";
    }
    return kids();
  }

  async function preprocessDocxOmmlToLatex(arrayBuffer) {
    try {
      await loadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js", () => Boolean(window.JSZip));
      const zip = await window.JSZip.loadAsync(arrayBuffer);
      const docXmlFile = zip.file("word/document.xml");
      if (!docXmlFile) return arrayBuffer;

      const xmlStr = await docXmlFile.async("string");
      const xmlDoc = new DOMParser().parseFromString(xmlStr, "application/xml");
      const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

      // 1) Gắn dấu __OLM_OK__ cho các run gạch chân <w:u> HOẶC tô màu đỏ <w:color> (đáp án đúng trong Word)
      const RED_HEX = new Set(["FF0000", "C00000", "E00000", "D00000", "DC2626", "B91C1C", "ED1C24"]);
      Array.from(xmlDoc.getElementsByTagNameNS(W_NS, "r")).forEach((rNode) => {
        const rPr = rNode.getElementsByTagNameNS(W_NS, "rPr")[0];
        if (!rPr) return;
        const uEl = rPr.getElementsByTagNameNS(W_NS, "u")[0];
        const hasUnderline = Boolean(uEl && (uEl.getAttribute("w:val") || uEl.getAttribute("val") || "single").toLowerCase() !== "none");
        const cEl = rPr.getElementsByTagNameNS(W_NS, "color")[0];
        const cVal = (cEl?.getAttribute("w:val") || cEl?.getAttribute("val") || "").toUpperCase();
        const isRed = RED_HEX.has(cVal);
        if (!hasUnderline && !isRed) return;
        const tEl = rNode.getElementsByTagNameNS(W_NS, "t")[0];
        if (tEl && /^\s*([A-D]\.?|[a-d]\)?)\s*$/.test(tEl.textContent || "")) {
          tEl.textContent = "__OLM_OK__" + tEl.textContent;
        }
      });

      // 2) Chuyển toàn bộ Word Equation <m:oMath> sang LaTeX ($...$)
      const mathNodes = Array.from(xmlDoc.getElementsByTagNameNS("*", "oMath"));
      mathNodes.forEach((mNode) => {
        const latex = ommlNodeToLatex(mNode).replace(/\s+/g, " ").trim();
        const wr = xmlDoc.createElementNS(W_NS, "w:r");
        const wt = xmlDoc.createElementNS(W_NS, "w:t");
        wt.setAttribute("xml:space", "preserve");
        wt.textContent = latex ? `$${latex}$` : "";
        wr.appendChild(wt);
        const parent = mNode.parentNode;
        if (parent && (parent.localName || "").toLowerCase() === "omathpara" && parent.parentNode) {
          parent.parentNode.replaceChild(wr, parent);
        } else if (parent) {
          parent.replaceChild(wr, mNode);
        }
      });

      zip.file("word/document.xml", new XMLSerializer().serializeToString(xmlDoc));
      return await zip.generateAsync({ type: "arraybuffer" });
    } catch (e) {
      console.warn("Bỏ qua bước chuyển OMML->LaTeX:", e);
      return arrayBuffer;
    }
  }

  function compressAndUploadStudentPhoto(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxW = 1200;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          const dataUrl = c.toDataURL("image/jpeg", 0.78);
          window.AppStorage.uploadExamImage(dataUrl, `essay_${Date.now()}.jpg`).then(resolve);
        };
        img.onerror = () => resolve(null);
        img.src = reader.result;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  let activeEssayRecordId = null;
  function openEssayGradeModal(recordId) {
    const rec = window.AppStorage.getRecords().find((r) => r.id === recordId);
    if (!rec) return;
    activeEssayRecordId = recordId;
    const mcScore = Math.max(0, Number(rec.score) - Number(rec.essayScore || 0));
    $("essayModalTitle").textContent = `📷 Bài Tự luận — ${rec.name} (${rec.className})`;
    $("essayModalMeta").textContent = `Mã đề ${rec.examCode} • Điểm trắc nghiệm: ${mcScore.toFixed(2)}đ • Điểm Tự luận hiện tại: ${Number(rec.essayScore || 0).toFixed(2)}đ`;
    $("essayScoreInput").value = rec.essayScore || "";
    if ($("essayCommentInput")) $("essayCommentInput").value = rec.essayComment || "";
    $("essaySaveStatus").textContent = "";
    $("essayImagesGallery").innerHTML = (rec.essayImages || []).map((url, i) => `
      <div style="background:var(--surface-2);padding:10px;border-radius:12px;border:1px solid var(--border);text-align:center;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:12px;color:var(--text-muted);">Ảnh ${i + 1}</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn" style="padding:3px 9px;font-size:12px;" data-rot-img="essayImg_${i}">↻ Xoay 90°</button>
            <a href="${escapeHtml(url)}" target="_blank" class="btn" style="padding:3px 9px;font-size:12px;text-decoration:none;">🔍 Phóng to</a>
          </div>
        </div>
        <img id="essayImg_${i}" data-deg="0" src="${escapeHtml(url)}" alt="Ảnh bài làm ${i + 1}" style="max-width:100%;max-height:520px;border-radius:8px;transition:transform 0.2s;" />
      </div>
    `).join("");
    $("essayImagesGallery").querySelectorAll("[data-rot-img]").forEach((btn) => {
      btn.onclick = () => {
        const im = $(btn.dataset.rotImg);
        if (!im) return;
        const deg = (Number(im.dataset.deg || 0) + 90) % 360;
        im.dataset.deg = String(deg);
        im.style.transform = `rotate(${deg}deg)`;
      };
    });
    $("essayGradeModal").style.display = "flex";
  }

  let esBundleId = null;
  function openExamSettingsModal(bundleId) {
    const b = window.AppStorage.getCustomBundles().find((x) => x.bundleId === bundleId);
    if (!b) return;
    esBundleId = bundleId;
    const s = b.settings || {};
    $("esTitle").textContent = `⚙️ Ca thi — ${b.title}`;
    $("esDuration").value = s.durationMin || CFG.examDurationMinutes || 90;
    $("esPassword").value = s.examPassword || "";
    $("esOpenAt").value = s.openAt || "";
    $("esCloseAt").value = s.closeAt || "";
    $("esStatus").textContent = "";
    $("examSettingsModal").style.display = "flex";
  }

  function printExamToPdf(ex, title) {
    if (!ex?.items?.length) return;
    const w = window.open("", "_blank");
    if (!w) { showMessage("Chặn Popup", "Vui lòng cho phép mở cửa sổ mới để in đề thi."); return; }
    const letters = ["A", "B", "C", "D"];
    const bodyHtml = ex.items.map((it) => {
      let ansHtml = "";
      if (it.part === 1) {
        ansHtml = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 18px;margin-top:6px;">${(it.options || []).map((o, i) => `<div><b>${letters[i]}.</b> ${o}</div>`).join("")}</div>`;
      } else if (it.part === 2) {
        ansHtml = `<div style="margin-top:6px;">${(it.statements || []).map((s) => `<div><b>${s.letter})</b> ${s.text}</div>`).join("")}</div>`;
      }
      return `<div style="margin-bottom:14px;page-break-inside:avoid;"><div><b>Câu ${it.qNum} (Phần ${it.part}).</b> ${it.text}</div>${it.svg ? `<div style="text-align:center;margin:8px 0;">${it.svg}</div>` : ""}${ansHtml}</div>`;
    }).join("");
    w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"/><title>In Đề ${ex.code}</title>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css"/>
      <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"><\/script>
      <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"><\/script>
      <style>body{font-family:'Times New Roman',serif;font-size:13.5pt;line-height:1.5;color:#000;max-width:800px;margin:20px auto;padding:0 16px;}img{max-width:340px;height:auto;}table{border-collapse:collapse;margin:8px auto;}th,td{border:1px solid #000;padding:4px 8px;text-align:center;}</style>
      </head><body>
      <div style="text-align:center;border-bottom:1.5px solid #000;padding-bottom:8px;margin-bottom:16px;">
        <div style="font-weight:bold;">TRƯỜNG PTDTNT THPT BÌNH THUẬN • TỔ TOÁN</div>
        <div style="font-size:15pt;font-weight:bold;margin:4px 0;">${escapeHtml(title || "ĐỀ KIỂM TRA TOÁN")} — MÃ ĐỀ ${escapeHtml(ex.code)}</div>
      </div>${bodyHtml}
      <script>window.onload=function(){if(window.renderMathInElement){renderMathInElement(document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});}setTimeout(function(){window.print();},450);};<\/script>
      </body></html>`);
    w.document.close();
  }

  function printAnswerKeyToPdf(ex, title) {
    if (!ex?.items?.length) return;
    const w = window.open("", "_blank");
    if (!w) { showMessage("Chặn Popup", "Vui lòng cho phép mở cửa sổ mới để in đáp án."); return; }
    const p1 = ex.items.filter((i) => i.part === 1);
    const p2 = ex.items.filter((i) => i.part === 2);
    const p3 = ex.items.filter((i) => i.part === 3);
    const quickP1 = p1.length ? `<table><tr><th>Câu</th>${p1.map((i) => `<th>${i.qNum}</th>`).join("")}</tr><tr><th>Đáp án</th>${p1.map((i) => `<td><b>${escapeHtml(i.answer)}</b></td>`).join("")}</tr></table>` : "";
    const quickP2 = p2.length ? `<div style="margin:8px 0;"><b>Phần II:</b> ${p2.map((i) => `Câu ${i.qNum}: <b>${(i.answer || []).join(" – ")}</b>`).join(" &nbsp;|&nbsp; ")}</div>` : "";
    const quickP3 = p3.length ? `<div style="margin:8px 0;"><b>Phần III:</b> ${p3.map((i) => `Câu ${i.qNum}: <b>${escapeHtml(String(i.answer || "").split("||")[0])}</b>`).join(" &nbsp;|&nbsp; ")}</div>` : "";
    const sols = ex.items.filter((i) => i.solution).map((i) => `<div style="margin-bottom:10px;"><b>Phần ${i.part} – Câu ${i.qNum}:</b> ${i.solution}</div>`).join("");
    w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"/><title>Đáp án Mã đề ${ex.code}</title>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css"/>
      <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"><\/script>
      <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"><\/script>
      <style>body{font-family:'Times New Roman',serif;font-size:13pt;line-height:1.5;color:#000;max-width:820px;margin:18px auto;padding:0 16px;}table{border-collapse:collapse;width:100%;margin:8px 0;}th,td{border:1px solid #000;padding:4px 6px;text-align:center;}</style>
      </head><body>
      <h3 style="text-align:center;margin:0 0 10px;">ĐÁP ÁN &amp; HƯỚNG DẪN GIẢI — ${escapeHtml(title || "ĐỀ TOÁN")} (MÃ ĐỀ ${escapeHtml(ex.code)})</h3>
      ${quickP1}${quickP2}${quickP3}<hr/><h4>HƯỚNG DẪN GIẢI CHI TIẾT</h4>${sols || "<i>Chưa có lời giải chi tiết.</i>"}
      <script>window.onload=function(){if(window.renderMathInElement){renderMathInElement(document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});}setTimeout(function(){window.print();},450);};<\/script>
      </body></html>`);
    w.document.close();
  }

  async function autoSyncOfflineSubmission() {
    if (!navigator.onLine) return;
    let pending = null;
    try { pending = JSON.parse(localStorage.getItem(PENDING_SUBMIT_KEY) || "null"); } catch {}
    if (!pending || !pending.name) return;
    const res = await window.AppStorage.saveResult(pending);
    if (res.cloudSaved) {
      try { localStorage.removeItem(PENDING_SUBMIT_KEY); } catch {}
      const row = $("submitReceiptRow");
      if (row) row.innerHTML = `<span style="color:var(--accent-bright);font-weight:700;">✅ Đã tự động đồng bộ khi có mạng! Mã biên lai: #${escapeHtml(res.receiptId)}</span>`;
    }
  }

  let aeBundle = null;
  async function openAnswerEditor(bundleId) {
    const b = window.AppStorage.getCustomBundles().find((x) => x.bundleId === bundleId);
    if (!b) return;
    $("aeStatus").textContent = "⏳ Đang tải bộ đề...";
    const exams = await window.AppStorage.loadBundleExams(bundleId);
    b.exams = exams;
    aeBundle = b;
    $("aeTitle").textContent = `✏️ Sửa đáp án — ${b.title}`;
    $("aeStatus").textContent = "";
    const sel = $("aeExamSelect");
    sel.innerHTML = exams.map((ex, i) => `<option value="${i}">Mã đề ${escapeHtml(ex.code)}</option>`).join("");
    sel.onchange = () => renderAeGrid(Number(sel.value));
    renderAeGrid(0);
    $("answerEditorModal").style.display = "flex";
  }

  function renderAeGrid(examIdx) {
    const ex = aeBundle?.exams?.[examIdx];
    const grid = $("aeGrid");
    if (!ex || !grid) return;
    grid.innerHTML = ex.items.filter((it) => it.part !== 4).map((it) => {
      const val = it.part === 2 ? (it.answer || []).join(",") : String(it.answer || "");
      const hint = it.part === 1 ? "A / B / C / D" : it.part === 2 ? "VD: Đ,S,Đ,S" : "VD: 34,6";
      return `
        <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:8px 10px;">
          <div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:4px;">Phần ${it.part} • Câu ${it.qNum}</div>
          <input type="text" data-ae-id="${escapeHtml(it.id)}" value="${escapeHtml(val)}" placeholder="${hint}"
            style="width:100%;padding:6px 8px;border-radius:7px;border:1px solid var(--border-strong);background:var(--surface);color:var(--text);font-weight:700;font-size:13.5px;" />
        </div>
      `;
    }).join("");
  }

  // Hàm kiểm tra chất lượng nhận dạng file .docx (đủ phần, đáp án, phương án, hình ảnh)
  function validateParsedDocx(parsed) {
    const items = parsed.items || [];
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const warnings = [];
    const p1Keys = [], p2Keys = [], p3Keys = [];

    items.forEach((it) => {
      counts[it.part] = (counts[it.part] || 0) + 1;
      const tag = `P${it.part}.C${it.qNum}`;
      if (it.part === 1) {
        p1Keys.push(`${it.qNum}${it.answer}`);
        const opts = it.options || [];
        if (opts.length !== 4 || opts.some((o) => !o || o === "...")) warnings.push(`${tag}: thiếu phương án A/B/C/D`);
        const norm = opts.map((o) => String(o).replace(/\s+/g, "").toLowerCase());
        if (new Set(norm).size < opts.length) warnings.push(`${tag}: có phương án trùng nhau`);
        if (it._ansDetected === false) warnings.push(`${tag}: chưa thấy gạch chân/tô đỏ/Chọn X (đang tạm là ${it.answer})`);
      } else if (it.part === 2) {
        p2Keys.push(`C${it.qNum}(${(it.answer || []).join("-")})`);
        if ((it.answer || []).every((v) => v === "S")) warnings.push(`${tag}: cả 4 ý đều là Sai (kiểm tra gạch chân a–d)`);
      } else if (it.part === 3) {
        p3Keys.push(`C${it.qNum}(${String(it.answer || "").split("||")[0]})`);
        if (!String(it.answer || "").trim()) warnings.push(`${tag}: trống đáp án Trả lời: [[...]]`);
      }
      if (/(như hình vẽ|hình bên|hình dưới đây|bảng biến thiên)/i.test(it.text || "") && !/<(img|svg)\b/i.test(it.text || "")) {
        warnings.push(`${tag}: đề nhắc hình vẽ/BBT nhưng không thấy ảnh`);
      }
    });

    const summaryHtml = `
      <div style="margin-bottom:6px;color:var(--accent-bright);font-weight:700;">
        ✅ Đọc chuẩn OLM: Khối ${escapeHtml(parsed.grade)} • ${items.length} câu (P1: ${counts[1]} | P2: ${counts[2]} | P3: ${counts[3]} | P4: ${counts[4]})
      </div>
      <div style="background:var(--surface);border:1px solid var(--border);border-radius:9px;padding:8px 10px;font-size:12.5px;line-height:1.6;">
        ${p1Keys.length ? `<div><b>Đáp án P1:</b> ${escapeHtml(p1Keys.join(" · "))}</div>` : ""}
        ${p2Keys.length ? `<div><b>Đáp án P2:</b> ${escapeHtml(p2Keys.join(" · "))}</div>` : ""}
        ${p3Keys.length ? `<div><b>Đáp án P3:</b> ${escapeHtml(p3Keys.join(" · "))}</div>` : ""}
      </div>
      ${warnings.length
        ? `<div style="margin-top:6px;color:var(--amber);font-size:12.5px;">⚠️ <b>${warnings.length} cảnh báo cần xem:</b> ${escapeHtml(warnings.slice(0, 5).join(" • "))}${warnings.length > 5 ? ` (+${warnings.length - 5}...)` : ""}</div>`
        : `<div style="margin-top:6px;color:var(--accent-bright);font-size:12.5px;">🎯 Kiểm tra nhận dạng: 0 lỗi, 100% câu hỏi có đáp án hợp lệ!</div>`}
    `;
    return { counts, warnings, summaryHtml };
  }

  async function handleImportFileChange(e) {
    const file = e.target.files?.[0];
    const status = $("importPreviewStatus");
    const saveBtn = $("saveImportedBundleBtn");
    pendingImportedBundle = null;
    saveBtn.disabled = true;
    if (!file) return;

    const ext = file.name.split(".").pop().toLowerCase();
    const defaultTitle = $("importBundleTitle").value.trim() || file.name.replace(/\.[^.]+$/, "");
    status.textContent = "⏳ Đang đọc và phân tích file...";

    try {
      if (ext === "json") {
        const data = JSON.parse(await file.text());
        if (Array.isArray(data.exams) && data.exams.length) {
          const g = $("importGradeSelect")?.value || String(data.grade || "12");
          const stampedExams = data.exams.map((ex) => ({ ...ex, grade: String(ex.grade || g) }));
          pendingImportedBundle = {
            ...data,
            grade: g,
            exams: stampedExams,
            title: $("importBundleTitle").value.trim() || data.title || defaultTitle
          };
          status.textContent = `✅ Đã đọc gói JSON (Khối ${g}): ${pendingImportedBundle.exams.length} mã đề (${pendingImportedBundle.exams[0].items.length} câu/đề). Sẵn sàng lưu!`;
          saveBtn.disabled = false;
          return;
        }
        throw new Error("File JSON không đúng định dạng gói đề (cần trường exams[]).");
      }

      if (ext === "docx") {
        await loadScriptOnce("https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js", () => Boolean(window.mammoth));
        const rawBuf = await file.arrayBuffer();
        const mathBuf = await preprocessDocxOmmlToLatex(rawBuf);
        const res = await window.mammoth.convertToHtml({ arrayBuffer: mathBuf });
        const compressedHtml = await compressDocxHtmlImages(res.value || "");
        const parsed = parseOlmDocxHtml(compressedHtml);
        if (!parsed.items.length) throw new Error("Không tìm thấy cấu trúc 'Câu 1.' trong file Word (.docx).");
        const code = String(Date.now()).slice(-4);
        const qaDocx = validateParsedDocx(parsed);
        const cleanItems = parsed.items.map(({ _ansDetected, ...rest }) => rest);
        pendingImportedBundle = {
          bundleId: "bundle_" + Date.now(),
          title: defaultTitle,
          grade: parsed.grade,
          count: 1,
          maxScore: parsed.maxScore,
          exams: [{
            code,
            grade: parsed.grade,
            label: `📘 [Khối ${parsed.grade}] ${defaultTitle} (Mã ${code})`,
            maxScore: parsed.maxScore,
            hasPart4: parsed.hasPart4,
            items: cleanItems
          }]
        };
        status.innerHTML = qaDocx.summaryHtml;
        saveBtn.disabled = false;
      } else {
        throw new Error("Chỉ hỗ trợ file Word (.docx) hoặc gói đề (.json).");
      }
    } catch (err) {
      status.textContent = `❌ Lỗi: ${err.message || err}`;
    }
  }

  // =========================================================================
  // 7. GẮN SỰ KIỆN
  // =========================================================================
  document.addEventListener("DOMContentLoaded", () => {
    if (CFG.appTitle) $("appTitleHeading").textContent = CFG.appTitle;
    if (CFG.appSubtitle) $("appSubtitleHeading").textContent = CFG.appSubtitle;

    applyTheme(localStorage.getItem(THEME_KEY) || "dark");
    applyGradeUI(localStorage.getItem(GRADE_KEY) || "12");
    checkDraftOnLoad();
    window.AppStorage.initStorage(updateStorageIndicator).then(async () => {
      const bundles = await window.AppStorage.loadCustomBundles();
      registerCustomBundles(bundles);
    });

    $("welcomeThemeBtn").onclick = toggleTheme;
    $("examThemeBtn").onclick = toggleTheme;

    // Cổng vào kín cho Giáo viên: ?admin=1 | Chạm 5 lần vào tiêu đề | Ctrl+Shift+A
    if (new URLSearchParams(window.location.search).get("admin") === "1") {
      if ($("welcomeAdminBtn")) $("welcomeAdminBtn").style.display = "inline-flex";
      setTimeout(openAdminFlow, 250);
    }
    let titleTaps = 0, tapResetTimer = null;
    $("appTitleHeading")?.addEventListener("click", () => {
      titleTaps++;
      clearTimeout(tapResetTimer);
      tapResetTimer = setTimeout(() => { titleTaps = 0; }, 2200);
      if (titleTaps >= 5) { titleTaps = 0; openAdminFlow(); }
    });
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        openAdminFlow();
      }
    });
    document.querySelectorAll(".grade-pill").forEach((pill) => {
      pill.onclick = () => applyGradeUI(pill.dataset.grade);
    });
    $("welcomeAdminBtn").onclick = openAdminFlow;
    $("examAdminBtn").onclick = openAdminFlow;
    $("startBtn").onclick = startNewExam;
    $("submitBtn").onclick = () => submitExam(false);
    $("flagBtn").onclick = toggleFlagCurrent;

    $("wrongFilterBtn").onclick = () => {
      onlyWrongFilter = !onlyWrongFilter;
      $("wrongFilterBtn").classList.toggle("active", onlyWrongFilter);
      renderDots();
    };

    $("resumeDraftBtn").onclick = () => {
      const d = window.AppStorage.loadDraft();
      if (d) launchExam(d);
    };
    $("discardDraftBtn").onclick = () => {
      window.AppStorage.clearDraft();
      $("resumeDraftBox").style.display = "none";
    };

    $("viewAnsBtn").onclick = () => {
      showSolutionsFlag = !showSolutionsFlag;
      $("viewAnsBtn").textContent = showSolutionsFlag ? "🙈 Ẩn lời giải" : "👁️ Xem lời giải";
      renderCurrentQuestion();
    };

    $("newExamBtn").onclick = () => {
      isStarted = false;
      isSubmitted = false;
      clearInterval(timerInterval);
      $("topControlBar").style.display = "none";
      $("examWorkspace").style.display = "none";
      $("bottomDock").style.display = "none";
      $("welcomeScreen").style.display = "flex";
      $("welcomeTools").style.display = "flex";
    };

    $("fullscreenBtn").onclick = () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    };

    $("prevBtn").onclick = () => { if (currentIndex > 0) { currentIndex--; persistDraft(); renderCurrentQuestion(); } };
    $("nextBtn").onclick = () => { if (currentIndex < examItems.length - 1) { currentIndex++; persistDraft(); renderCurrentQuestion(); } };

    // Thông báo trực quan khi rớt mạng / có mạng lại trong lúc đang thi
    const syncOnlineBanner = () => {
      let banner = $("offlineExamBanner");
      if (!navigator.onLine && isStarted && !isSubmitted) {
        if (!banner) {
          banner = document.createElement("div");
          banner.id = "offlineExamBanner";
          banner.style.cssText = "background:var(--amber-soft);border:1px solid var(--amber);color:var(--text);padding:9px 14px;border-radius:11px;font-size:13px;font-weight:600;text-align:center;";
          banner.textContent = "📡 Mất kết nối mạng — Bạn cứ tiếp tục làm bài bình thường, hệ thống đang tự lưu toàn bộ đề & đáp án trên máy!";
          $("examWorkspace")?.prepend(banner);
        }
        banner.style.display = "block";
      } else if (banner) {
        banner.style.display = "none";
      }
    };
    window.addEventListener("offline", syncOnlineBanner);
    window.addEventListener("online", () => { syncOnlineBanner(); autoSyncOfflineSubmission(); });
    autoSyncOfflineSubmission();

    // Bottom Sheet Phiếu trả lời trên Mobile
    window.closeQuestionSheet = function () {
      $("examSidebar")?.classList.remove("open");
      $("sheetBackdrop")?.classList.remove("open");
    };
    $("openSheetBtn").onclick = () => {
      if (window.innerWidth <= 920) {
        $("examSidebar")?.classList.add("open");
        $("sheetBackdrop")?.classList.add("open");
      }
    };
    $("closeSheetBtn").onclick = closeQuestionSheet;
    $("sheetBackdrop").onclick = closeQuestionSheet;

    // Vuốt trái / phải trên điện thoại để chuyển câu (bỏ qua khi đang cuộn bảng biểu / BBT)
    let touchStartX = 0, touchStartY = 0, ignoreSwipe = false;
    const stageEl = $("questionStage");
    stageEl.addEventListener("touchstart", (e) => {
      if (!isStarted || e.touches.length !== 1) return;
      ignoreSwipe = Boolean(e.target.closest(".table-center-row, .bbt-center-row, input, textarea"));
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    stageEl.addEventListener("touchend", (e) => {
      if (!isStarted || ignoreSwipe || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        if (dx < 0 && currentIndex < examItems.length - 1) { currentIndex++; renderCurrentQuestion(); }
        else if (dx > 0 && currentIndex > 0) { currentIndex--; renderCurrentQuestion(); }
      }
    }, { passive: true });

    document.querySelectorAll(".part-tab").forEach((btn) => {
      btn.onclick = () => {
        const part = Number(btn.dataset.part);
        const idx = examItems.findIndex((it) => it.part === part);
        if (idx >= 0) { currentIndex = idx; renderCurrentQuestion(); }
      };
    });

    $("lbBtn").onclick = openLeaderboard;
    $("rubricBtn").onclick = openRubric;
    $("examMgrBtn").onclick = openExamManager;
    $("openExamMgrFromLbBtn").onclick = () => {
      $("leaderboardModal").style.display = "none";
      openExamManager();
    };
    $("closeExamMgrBtn").onclick = () => { $("examManagerModal").style.display = "none"; };
    $("importExamFile").addEventListener("change", handleImportFileChange);
    $("saveImportedBundleBtn").onclick = async () => {
      if (!pendingImportedBundle) return;
      const btn = $("saveImportedBundleBtn");
      const status = $("importPreviewStatus");
      btn.disabled = true;

      let toSave = pendingImportedBundle;
      const want24 = Boolean($("autoGen24Toggle")?.checked) && (toSave.exams?.length === 1);

      if (want24) {
        const baseEx = toSave.exams[0];
        const baseCode = 200 + (Math.floor(Date.now() / 1000) % 700);
        status.textContent = "🐍 Đang gọi Python API sinh 24 mã đề thay số đẹp...";
        try {
          const resp = await fetch("/api/generate_24", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: toSave.title,
              grade: toSave.grade,
              baseCode,
              count: 24,
              hasPart4: baseEx.hasPart4,
              maxScore: baseEx.maxScore,
              items: baseEx.items
            })
          });
          if (resp.status === 422) {
            const bad = await resp.json();
            const errs = (bad.qaReport?.criticalErrors || []).slice(0, 3).join("; ");
            status.textContent = `❌ Python QA chặn xuất đề vì phát hiện lỗi nghiêm trọng: ${errs}`;
            btn.disabled = false;
            return;
          }
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          toSave = await resp.json();
          const qa = toSave.qaReport;
          const qaMsg = qa ? ` (✅ QA 4 lớp: ${qa.checkedQuestions} câu chuẩn, ${qa.warningCount} cảnh báo)` : "";
          status.textContent = `🐍 Python đã sinh xong 24 mã đề (${baseCode}–${baseCode + 23})${qaMsg}. Đang lưu lên Supabase...`;
        } catch (pyErr) {
          // Dự phòng khi chạy cục bộ (không có Vercel Python API): tự tráo 24 mã đề trên trình duyệt
          const exams24 = [];
          for (let k = 0; k < 24; k++) {
            const code = String(baseCode + k);
            const items = baseEx.items.map((it) => {
              const copy = JSON.parse(JSON.stringify(it));
              if (copy.part === 1 && Array.isArray(copy.options) && copy.options.length === 4) {
                const letters = ["A", "B", "C", "D"];
                const ansIdx = Math.max(0, letters.indexOf(copy.answer));
                const paired = copy.options.map((t, i) => ({ t, ok: i === ansIdx }));
                for (let i = paired.length - 1; i > 0; i--) {
                  const j = Math.floor(Math.random() * (i + 1));
                  [paired[i], paired[j]] = [paired[j], paired[i]];
                }
                copy.options = paired.map((p) => p.t);
                copy.answer = letters[paired.findIndex((p) => p.ok)];
              }
              return copy;
            });
            exams24.push({ ...baseEx, code, label: `📘 [Khối ${toSave.grade}] ${toSave.title} — Mã ${code}`, items });
          }
          toSave = { ...toSave, bundleId: `bundle_${toSave.grade}_${baseCode}_24`, title: `${toSave.title} (24 mã đề)`, count: 24, exams: exams24 };
          status.textContent = `⚡ Đã sinh 24 mã đề dự phòng (offline). Đang lưu lên Supabase...`;
        }
      }

      const saved = await window.AppStorage.saveCustomBundle(toSave);
      registerCustomBundles([saved]);
      renderCustomBundlesTable();
      if (saved.cloudError) {
        if (saved.cloudError.includes("42501") || saved.cloudError.includes("401")) {
          window.AppStorage.adminSignOut();
          isAdmin = false;
          status.textContent = "🔒 Phiên đăng nhập Giáo viên chưa có hoặc đã hết hạn. Bấm ⚙️ để đăng nhập bằng Email + Mật khẩu Supabase Auth rồi lưu lại!";
        } else {
          status.textContent = `⚠️ Lưu Supabase thất bại (${saved.cloudError}).`;
        }
        btn.disabled = false;
      } else {
        status.textContent = `🎉 Đã lưu thành công "${saved.title}" (${saved.count} mã đề) lên Supabase!`;
        pendingImportedBundle = null;
      }
    };
    $("exportExcelBtn").onclick = exportExcel;
    $("regradeAllBtn").onclick = regradeAllVisible;
    $("openQrModalBtn").onclick = openQrModal;
    $("closeQrBtn").onclick = () => { $("qrModal").style.display = "none"; };
    $("copyQrLinkBtn").onclick = () => {
      const url = $("qrLinkText").textContent;
      navigator.clipboard?.writeText(url).then(() => {
        $("copyQrLinkBtn").textContent = "✅ Đã sao chép link!";
        setTimeout(() => { $("copyQrLinkBtn").textContent = "📋 Sao chép đường link cho học sinh"; }, 1800);
      });
    };
    $("closeSdBtn").onclick = () => { $("studentDetailModal").style.display = "none"; };
    $("closeAeBtn").onclick = () => { $("answerEditorModal").style.display = "none"; };
    $("printExamBtn").onclick = () => {
      if (!aeBundle) return;
      const ex = aeBundle.exams?.[Number($("aeExamSelect").value || 0)];
      if (ex) printExamToPdf(ex, aeBundle.title);
    };
    $("printKeyBtn").onclick = () => {
      if (!aeBundle) return;
      const ex = aeBundle.exams?.[Number($("aeExamSelect").value || 0)];
      if (ex) printAnswerKeyToPdf(ex, aeBundle.title);
    };
    $("closeEsBtn").onclick = () => { $("examSettingsModal").style.display = "none"; };
    $("saveEsBtn").onclick = async () => {
      if (!esBundleId) return;
      await window.AppStorage.updateBundleSettings(esBundleId, {
        durationMin: Math.max(5, Number($("esDuration").value || 90)),
        examPassword: $("esPassword").value.trim(),
        openAt: $("esOpenAt").value || "",
        closeAt: $("esCloseAt").value || ""
      });
      $("esStatus").textContent = "✅ Đã lưu cài đặt ca thi lên Supabase!";
      renderCustomBundlesTable();
      populateExamSelector();
    };
    $("saveAeBtn").onclick = async () => {
      if (!aeBundle) return;
      const idx = Number($("aeExamSelect").value || 0);
      const ex = aeBundle.exams[idx];
      if (!ex) return;
      $("aeGrid").querySelectorAll("[data-ae-id]").forEach((inp) => {
        const it = ex.items.find((x) => x.id === inp.dataset.aeId);
        if (!it) return;
        const v = inp.value.trim();
        if (it.part === 1) it.answer = v.toUpperCase();
        else if (it.part === 2) it.answer = v.split(/[,\s]+/).map((s) => (/^đ/i.test(s) ? "Đ" : "S")).slice(0, 4);
        else if (it.part === 3) it.answer = v;
      });
      try {
        await window.AppStorage.updateBundleExams(aeBundle.bundleId, aeBundle.exams);
        registerCustomBundles([aeBundle]);
        $("aeStatus").textContent = "✅ Đã lưu đáp án mới lên Supabase!";
      } catch (err) {
        $("aeStatus").textContent = "❌ Lỗi lưu: " + (err.message || err);
      }
    };
    $("teacherLogoutBtn").onclick = () => {
      window.AppStorage.adminSignOut();
      isAdmin = false;
      updateAdminUI();
      $("leaderboardModal").style.display = "none";
      showMessage("Đã đăng xuất", "✅ Đã đăng xuất tài khoản Giáo viên an toàn.");
    };
    $("lbSearchInput").addEventListener("input", renderLeaderboardRows);
    $("lbClassFilter").addEventListener("change", renderLeaderboardRows);
    $("lbExamFilter").addEventListener("change", renderLeaderboardRows);
    $("lbDateFilter")?.addEventListener("change", renderLeaderboardRows);
    $("lbSortSelect").addEventListener("change", renderLeaderboardRows);
    $("lbBestOnlyToggle").addEventListener("change", renderLeaderboardRows);
    $("bulkDeleteBtn").onclick = () => {
      const targets = getFilteredLeaderboardRecords();
      if (!targets.length) { showMessage("Xóa danh sách", "Không có bản ghi nào đang hiển thị để xóa."); return; }
      showConfirm("Xóa hàng loạt", `Bạn có chắc chắn muốn xóa ${targets.length} bản ghi đang hiển thị theo bộ lọc hiện tại? (Không thể hoàn tác)`, async () => {
        let okCount = 0;
        for (const r of targets) {
          const res = await window.AppStorage.deleteResult(r.id);
          if (res?.error) {
            if (res.error === "RLS_OR_EXPIRED" || res.error.includes("401")) {
              window.AppStorage.adminSignOut();
              isAdmin = false;
              showMessage("Phiên đăng nhập hết hạn", `🔒 Đã xóa được ${okCount} bài thì phiên Giáo viên hết hạn. Hãy đăng nhập lại bằng Email + Mật khẩu để tiếp tục!`);
            } else {
              showMessage("Lỗi xóa hàng loạt", `❌ Đã xóa ${okCount} bài, lỗi: ${res.error}`);
            }
            openLeaderboard();
            return;
          }
          okCount++;
        }
        openLeaderboard();
        showMessage("Hoàn tất xóa", `✅ Đã xóa sạch ${okCount} bản ghi khỏi Supabase!`);
      });
    };
    $("closeLbBtn").onclick = () => { $("leaderboardModal").style.display = "none"; };
    $("closeRubricBtn").onclick = () => { $("rubricModal").style.display = "none"; };
    $("closeEssayModalBtn").onclick = () => { $("essayGradeModal").style.display = "none"; };
    $("saveEssayScoreBtn").onclick = async () => {
      if (!activeEssayRecordId) return;
      const rec = window.AppStorage.getRecords().find((r) => r.id === activeEssayRecordId);
      if (!rec) return;
      const essayPt = Math.max(0, Number($("essayScoreInput").value || 0));
      const essayCmt = ($("essayCommentInput")?.value || "").trim();
      const mcScore = Math.max(0, Number(rec.score) - Number(rec.essayScore || 0));
      const newTotal = Math.round((mcScore + essayPt) * 100) / 100;
      try {
        await window.AppStorage.updateEssayScore(activeEssayRecordId, essayPt, newTotal, essayCmt);
        $("essaySaveStatus").textContent = `✅ Đã lưu! Tổng điểm mới: ${newTotal.toFixed(2)}đ`;
        renderLeaderboardRows();
      } catch (err) {
        $("essaySaveStatus").textContent = `❌ Lỗi lưu: ${err.message || err}`;
      }
    };
    $("messageModalCloseBtn").onclick = () => { $("messageModal").style.display = "none"; };
  });
})();
