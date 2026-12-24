/**
 * Lớp lưu trữ độc lập: hỗ trợ LocalStorage (mặc định), Supabase và Firebase riêng.
 * Đồng thời quản lý tự động lưu nháp bài thi (auto-save draft).
 */
(function () {
  const RESULTS_KEY = "toan12_hk1_results_v2";
  const DRAFT_KEY = "toan12_hk1_draft_v2";
  const BUNDLES_KEY = "toan12_custom_bundles_v2";
  const AUTH_KEY = "toan12_sb_auth_v2";
  let bundlesCache = [];
  let adminAccessToken = "";
  let adminEmail = "";
  try {
    const savedAuth = JSON.parse(localStorage.getItem(AUTH_KEY) || "null");
    if (savedAuth?.access_token) {
      adminAccessToken = savedAuth.access_token;
      adminEmail = savedAuth.email || "";
    }
  } catch {}

  const cfg = () => window.APP_CONFIG || { storageMode: "local" };

  let recordsCache = [];
  let statusCallback = null;
  let fbState = { ready: false, db: null, colRef: null, addDoc: null, deleteDoc: null, doc: null, getDocs: null };

  function notifyStatus(state, label, tooltip) {
    if (typeof statusCallback === "function") statusCallback(state, label, tooltip);
  }

  function normalizeRecord(r) {
    const ts = Number(r.timestamp || Date.now());
    const dur = Number(r.durationSec || r.duration_sec || 0);
    return {
      id: String(r.id || ("loc_" + ts + "_" + Math.random().toString(36).slice(2, 7))),
      name: String(r.name || ""),
      className: String(r.className || r.class_name || ""),
      examCode: String(r.examCode || r.exam_code || ""),
      attempt: Number(r.attempt || 1),
      durationSec: dur,
      score: Number(r.score || 0),
      essayScore: Number(r.essayScore || r.essay_score || 0),
      essayComment: String(r.essayComment || r.essay_comment || ""),
      essayImages: Array.isArray(r.essayImages || r.essay_images) ? (r.essayImages || r.essay_images) : [],
      userAnswers: r.userAnswers || r.user_answers || null,
      tabSwitches: Number(r.tabSwitches || r.tab_switches || 0),
      wrongIds: Array.isArray(r.wrongIds || r.wrong_ids) ? (r.wrongIds || r.wrong_ids) : [],
      startTime: Number(r.startTime || r.start_time || (ts - dur * 1000)),
      timestamp: ts
    };
  }

  function readLocalRecords() {
    try {
      const raw = localStorage.getItem(RESULTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.map(normalizeRecord) : [];
    } catch {
      return [];
    }
  }

  function writeLocalRecords(list) {
    try {
      localStorage.setItem(RESULTS_KEY, JSON.stringify(list));
    } catch (e) {
      console.warn("Không thể lưu LocalStorage:", e);
    }
  }

  async function initStorage(onStatus) {
    statusCallback = onStatus || null;
    const mode = cfg().storageMode || "local";

    if (mode === "supabase") {
      const sb = cfg().supabase || {};
      if (!sb.url || !sb.anonKey) {
        recordsCache = readLocalRecords();
        notifyStatus("local", "💾 Lưu cục bộ (chưa cấu hình Supabase)", "Chưa điền URL/Key Supabase trong js/config.js");
        return recordsCache;
      }
      try {
        notifyStatus("connecting", "⏳ Đang kết nối Supabase...", "Đang tải dữ liệu từ Supabase");
        const res = await fetch(`${sb.url.replace(/\/$/, "")}/rest/v1/${sb.table}?select=*&order=timestamp.desc`, {
          headers: sbHeaders(sb)
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        recordsCache = Array.isArray(data) ? data.map(normalizeRecord) : [];
        notifyStatus("connected", "☁️ Đã kết nối Supabase", `Đồng bộ Supabase thành công (${recordsCache.length} bản ghi)`);
        return recordsCache;
      } catch (err) {
        console.warn("Lỗi Supabase, chuyển về cục bộ:", err);
        recordsCache = readLocalRecords();
        notifyStatus("error", "⚠️ Lỗi Supabase (dùng cục bộ)", String(err.message || err));
        return recordsCache;
      }
    }

    if (mode === "firebase") {
      const fb = cfg().firebase || {};
      if (!fb.apiKey || !fb.projectId) {
        recordsCache = readLocalRecords();
        notifyStatus("local", "💾 Lưu cục bộ (chưa cấu hình Firebase)", "Chưa điền Firebase config trong js/config.js");
        return recordsCache;
      }
      try {
        notifyStatus("connecting", "⏳ Đang kết nối Firebase...", "Đang kết nối Firestore riêng");
        const [
          { initializeApp },
          { getFirestore, collection, doc, addDoc, deleteDoc, getDocs }
        ] = await Promise.all([
          import("https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js"),
          import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js")
        ]);
        const app = initializeApp(fb);
        const db = getFirestore(app);
        const colRef = collection(db, fb.collectionPath || "toan12_hk1_results");
        fbState = { ready: true, db, colRef, addDoc, deleteDoc, doc, getDocs };
        const snap = await getDocs(colRef);
        const items = [];
        snap.forEach(d => items.push(normalizeRecord({ id: d.id, ...d.data() })));
        recordsCache = items;
        notifyStatus("connected", "☁️ Đã kết nối Firebase", `Đồng bộ Firebase thành công (${items.length} bản ghi)`);
        return recordsCache;
      } catch (err) {
        console.warn("Lỗi Firebase, chuyển về cục bộ:", err);
        recordsCache = readLocalRecords();
        notifyStatus("error", "⚠️ Lỗi Firebase (dùng cục bộ)", String(err.message || err));
        return recordsCache;
      }
    }

    // Mặc định: LocalStorage độc lập
    recordsCache = readLocalRecords();
    notifyStatus("local", "💾 Lưu trữ cục bộ", `Đang lưu độc lập trên trình duyệt (${recordsCache.length} bản ghi)`);
    return recordsCache;
  }

  async function saveResult(record) {
    const rec = normalizeRecord(record);
    const mode = cfg().storageMode || "local";

    let lastErr = "";
    if (mode === "supabase" && cfg().supabase?.url && cfg().supabase?.anonKey) {
      const sb = cfg().supabase;
      const payload = JSON.stringify({
        name: rec.name,
        class_name: rec.className,
        exam_code: rec.examCode,
        attempt: rec.attempt,
        duration_sec: rec.durationSec,
        score: rec.score,
        essay_score: rec.essayScore || 0,
        essay_images: rec.essayImages || [],
        user_answers: rec.userAnswers || null,
        tab_switches: rec.tabSwitches,
        wrong_ids: rec.wrongIds || [],
        start_time: rec.startTime,
        timestamp: rec.timestamp
      });
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const res = await fetch(`${sb.url.replace(/\/$/, "")}/rest/v1/${sb.table}`, {
            method: "POST",
            headers: sbHeaders(sb, { "Content-Type": "application/json", Prefer: "return=representation" }),
            body: payload
          });
          if (res.ok) {
            const inserted = await res.json();
            const saved = Array.isArray(inserted) && inserted[0] ? normalizeRecord(inserted[0]) : rec;
            recordsCache.unshift(saved);
            writeLocalRecords(recordsCache);
            return { ok: true, mode: "supabase", cloudSaved: true, receiptId: String(saved.id).slice(0, 8).toUpperCase(), record: saved };
          }
          lastErr = `HTTP ${res.status}`;
        } catch (e) {
          lastErr = String(e.message || e);
        }
        if (attempt < 2) await new Promise((r) => setTimeout(r, 800));
      }
    }

    if (mode === "firebase" && fbState.ready) {
      try {
        const docRef = await fbState.addDoc(fbState.colRef, {
          name: rec.name,
          className: rec.className,
          examCode: rec.examCode,
          attempt: rec.attempt,
          durationSec: rec.durationSec,
          score: rec.score,
          tabSwitches: rec.tabSwitches,
          startTime: rec.startTime,
          timestamp: rec.timestamp
        });
        rec.id = docRef.id;
        recordsCache.unshift(rec);
        return { ok: true, mode: "firebase", record: rec };
      } catch (e) {
        console.warn("Lỗi ghi Firebase:", e);
      }
    }

    recordsCache.unshift(rec);
    writeLocalRecords(recordsCache);
    notifyStatus("local", "💾 Lưu trữ cục bộ", `Đang lưu độc lập trên trình duyệt (${recordsCache.length} bản ghi)`);
    return { ok: true, mode: "local", cloudSaved: false, error: lastErr || "", receiptId: "", record: rec };
  }

  async function deleteResult(id) {
    const mode = cfg().storageMode || "local";
    if (mode === "supabase" && cfg().supabase?.url && cfg().supabase?.anonKey) {
      const sb = cfg().supabase;
      const res = await fetch(`${sb.url.replace(/\/$/, "")}/rest/v1/${sb.table}?id=eq.${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: sbHeaders(sb, { Prefer: "return=representation" })
      });
      if (!res.ok) return { error: `HTTP ${res.status}: ${await res.text()}` };
      const deleted = await res.json().catch(() => []);
      if (!Array.isArray(deleted) || deleted.length === 0) {
        return { error: "RLS_OR_EXPIRED" };
      }
    } else if (mode === "firebase" && fbState.ready) {
      try {
        await fbState.deleteDoc(fbState.doc(fbState.db, cfg().firebase.collectionPath || "toan12_hk1_results", id));
      } catch (e) { return { error: String(e.message || e) }; }
    }
    recordsCache = recordsCache.filter(r => r.id !== id);
    writeLocalRecords(recordsCache);
    return { ok: true };
  }

  function getRecords() {
    return recordsCache.slice();
  }

  // --- Tự động lưu nháp bài thi ---
  function saveDraft(draftObj) {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draftObj, savedAt: Date.now() }));
    } catch {}
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const d = JSON.parse(raw);
      return d && d.examIndex !== undefined && d.student?.name ? d : null;
    } catch {
      return null;
    }
  }

  function clearDraft() {
    try { localStorage.removeItem(DRAFT_KEY); } catch {}
  }

  function readLocalBundles() {
    try {
      const raw = localStorage.getItem(BUNDLES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  }

  function writeLocalBundles(list) {
    try { localStorage.setItem(BUNDLES_KEY, JSON.stringify(list)); } catch {}
  }

  async function loadCustomBundles() {
    const mode = cfg().storageMode || "local";
    if (mode === "supabase" && cfg().supabase?.url && cfg().supabase?.anonKey) {
      const sb = cfg().supabase;
      const tbl = sb.examsTable || "toan12_custom_exams";
      try {
        // Chỉ tải metadata nhẹ (~1KB thay vì >1MB) khi mở màn hình chào mừng để tiết kiệm 99% Egress Supabase
        const res = await fetch(`${sb.url.replace(/\/$/, "")}/rest/v1/${tbl}?select=bundle_id,title,grade,count,max_score,settings,created_at&order=created_at.desc`, {
          headers: sbHeaders(sb)
        });
        if (res.ok) {
          const rows = await res.json();
          const prevMap = new Map(bundlesCache.map((b) => [b.bundleId, b]));
          bundlesCache = (rows || []).map((r) => ({
            bundleId: r.bundle_id,
            title: r.title,
            grade: String(r.grade || "12"),
            count: Number(r.count || 1),
            maxScore: Number(r.max_score || 10),
            settings: r.settings || { active: true, limitOneAttempt: false, hideSolutions: false },
            exams: prevMap.get(r.bundle_id)?.exams || [],
            createdAt: Number(r.created_at || Date.now())
          }));
          return bundlesCache;
        }
      } catch (e) {
        console.warn("Không đọc được kho đề từ Supabase, dùng cục bộ:", e);
      }
    }
    if (mode === "firebase" && fbState.ready) {
      try {
        const { collection } = await import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js");
        const snap = await fbState.getDocs(collection(fbState.db, "toan12_custom_exams"));
        const items = [];
        snap.forEach(d => items.push({ ...d.data(), docId: d.id }));
        bundlesCache = items;
        writeLocalBundles(items);
        return items;
      } catch (e) {
        console.warn("Không đọc được kho đề từ Firebase, dùng cục bộ:", e);
      }
    }
    bundlesCache = readLocalBundles();
    return bundlesCache;
  }

  function sbHeaders(sb, extra = {}) {
    const h = { apikey: sb.anonKey, ...extra };
    if (adminAccessToken) {
      h.Authorization = `Bearer ${adminAccessToken}`;
    } else if (sb.anonKey && sb.anonKey.startsWith("eyJ")) {
      h.Authorization = `Bearer ${sb.anonKey}`;
    }
    return h;
  }

  async function adminSignIn(email, password) {
    const sb = cfg().supabase || {};
    if (!sb.url || !sb.anonKey) throw new Error("Chưa cấu hình Supabase.");
    const res = await fetch(`${sb.url.replace(/\/$/, "")}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: sb.anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      throw new Error(data.error_description || data.msg || "Sai email hoặc mật khẩu giáo viên.");
    }
    adminAccessToken = data.access_token;
    adminEmail = email;
    try { localStorage.setItem(AUTH_KEY, JSON.stringify({ access_token: adminAccessToken, email })); } catch {}
    return { email };
  }

  function adminSignOut() {
    adminAccessToken = "";
    adminEmail = "";
    try { localStorage.removeItem(AUTH_KEY); } catch {}
  }

  function getAdminSession() {
    return adminAccessToken ? { email: adminEmail } : null;
  }

  // Tải ảnh lên Supabase Storage bucket "exam-images" (dùng chung URL cho 24 mã đề, giảm 90% dung lượng)
  async function uploadExamImage(dataUrl, fileName) {
    const sb = cfg().supabase || {};
    if ((cfg().storageMode || "local") !== "supabase" || !sb.url || !sb.anonKey) return dataUrl;
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const path = `docx/${Date.now()}_${fileName || "img.jpg"}`;
      const base = sb.url.replace(/\/$/, "");
      const res = await fetch(`${base}/storage/v1/object/exam-images/${path}`, {
        method: "POST",
        headers: sbHeaders(sb, { "Content-Type": blob.type || "image/jpeg", "x-upsert": "true" }),
        body: blob
      });
      if (!res.ok) return dataUrl; // Dự phòng base64 nếu chưa tạo bucket exam-images
      return `${base}/storage/v1/object/public/exam-images/${path}`;
    } catch {
      return dataUrl;
    }
  }

  async function updateBundleSettings(bundleId, newSettings) {
    const target = bundlesCache.find((b) => b.bundleId === bundleId);
    if (!target) return null;
    const merged = { active: true, limitOneAttempt: false, hideSolutions: false, ...(target.settings || {}), ...newSettings };
    target.settings = merged;
    const mode = cfg().storageMode || "local";
    if (mode === "supabase" && cfg().supabase?.url && cfg().supabase?.anonKey) {
      const sb = cfg().supabase;
      const tbl = sb.examsTable || "toan12_custom_exams";
      try {
        await fetch(`${sb.url.replace(/\/$/, "")}/rest/v1/${tbl}?bundle_id=eq.${encodeURIComponent(bundleId)}`, {
          method: "PATCH",
          headers: sbHeaders(sb, { "Content-Type": "application/json", Prefer: "return=minimal" }),
          body: JSON.stringify({ settings: merged })
        });
      } catch (e) { console.warn("Lỗi cập nhật cài đặt bộ đề:", e); }
    }
    writeLocalBundles(bundlesCache);
    return target;
  }

  async function updateBundleExams(bundleId, exams) {
    const target = bundlesCache.find((b) => b.bundleId === bundleId);
    if (target) target.exams = exams;
    const mode = cfg().storageMode || "local";
    if (mode === "supabase" && cfg().supabase?.url && cfg().supabase?.anonKey) {
      const sb = cfg().supabase;
      const tbl = sb.examsTable || "toan12_custom_exams";
      const res = await fetch(`${sb.url.replace(/\/$/, "")}/rest/v1/${tbl}?bundle_id=eq.${encodeURIComponent(bundleId)}`, {
        method: "PATCH",
        headers: sbHeaders(sb, { "Content-Type": "application/json", Prefer: "return=minimal" }),
        body: JSON.stringify({ exams })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
    }
    writeLocalBundles(bundlesCache);
    return target;
  }

  async function saveCustomBundle(bundle) {
    const clean = {
      bundleId: bundle.bundleId || ("bundle_" + Date.now()),
      title: String(bundle.title || "Bộ đề mới"),
      grade: String(bundle.grade || "12"),
      count: Number(bundle.exams?.length || 1),
      maxScore: Number(bundle.maxScore || 10),
      exams: bundle.exams || [],
      createdAt: Date.now()
    };
    let syncedToCloud = false;
    let cloudError = "";
    const mode = cfg().storageMode || "local";
    if (mode === "supabase" && cfg().supabase?.url && cfg().supabase?.anonKey) {
      const sb = cfg().supabase;
      const tbl = sb.examsTable || "toan12_custom_exams";
      try {
        const res = await fetch(`${sb.url.replace(/\/$/, "")}/rest/v1/${tbl}`, {
          method: "POST",
          headers: sbHeaders(sb, { "Content-Type": "application/json", Prefer: "return=minimal" }),
          body: JSON.stringify({
            bundle_id: clean.bundleId,
            title: clean.title,
            grade: clean.grade,
            count: clean.count,
            max_score: clean.maxScore,
            exams: clean.exams,
            created_at: clean.createdAt
          })
        });
        if (!res.ok) {
          const errTxt = await res.text();
          throw new Error(`HTTP ${res.status}: ${errTxt}`);
        }
        syncedToCloud = true;
      } catch (e) {
        cloudError = String(e.message || e);
        console.warn("Lỗi lưu kho đề lên Supabase:", e);
      }
    } else if (mode === "firebase" && fbState.ready) {
      try {
        const { collection } = await import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js");
        const docRef = await fbState.addDoc(collection(fbState.db, "toan12_custom_exams"), clean);
        clean.docId = docRef.id;
        syncedToCloud = true;
      } catch (e) {
        cloudError = String(e.message || e);
      }
    }
    bundlesCache = [clean, ...bundlesCache.filter(b => b.bundleId !== clean.bundleId)];
    writeLocalBundles(bundlesCache);
    return { ...clean, syncedToCloud, cloudError };
  }

  async function deleteCustomBundle(bundleId) {
    const target = bundlesCache.find(b => b.bundleId === bundleId);
    const mode = cfg().storageMode || "local";
    if (mode === "supabase" && cfg().supabase?.url && cfg().supabase?.anonKey) {
      const sb = cfg().supabase;
      const tbl = sb.examsTable || "toan12_custom_exams";
      const res = await fetch(`${sb.url.replace(/\/$/, "")}/rest/v1/${tbl}?bundle_id=eq.${encodeURIComponent(bundleId)}`, {
        method: "DELETE",
        headers: sbHeaders(sb, { Prefer: "return=representation" })
      });
      if (!res.ok) {
        return { error: `HTTP ${res.status}: ${await res.text()}` };
      }
      const deleted = await res.json().catch(() => []);
      if (!Array.isArray(deleted) || deleted.length === 0) {
        return { error: "RLS_OR_EXPIRED" };
      }
    } else if (mode === "firebase" && fbState.ready && target?.docId) {
      try {
        await fbState.deleteDoc(fbState.doc(fbState.db, "toan12_custom_exams", target.docId));
      } catch (e) { return { error: String(e.message || e) }; }
    }
    bundlesCache = bundlesCache.filter(b => b.bundleId !== bundleId);
    writeLocalBundles(bundlesCache);
    return { removed: target };
  }

  // Tải nội dung đề của đúng 1 bộ đề khi học sinh bấm Bắt đầu (lazy-load)
  async function loadBundleExams(bundleId) {
    const target = bundlesCache.find((b) => b.bundleId === bundleId);
    if (target && Array.isArray(target.exams) && target.exams.length) return target.exams;
    const mode = cfg().storageMode || "local";
    if (mode === "supabase" && cfg().supabase?.url && cfg().supabase?.anonKey) {
      const sb = cfg().supabase;
      const tbl = sb.examsTable || "toan12_custom_exams";
      const res = await fetch(`${sb.url.replace(/\/$/, "")}/rest/v1/${tbl}?select=exams&bundle_id=eq.${encodeURIComponent(bundleId)}&limit=1`, {
        headers: sbHeaders(sb)
      });
      if (res.ok) {
        const rows = await res.json();
        const exams = Array.isArray(rows?.[0]?.exams) ? rows[0].exams : [];
        if (target) target.exams = exams;
        return exams;
      }
    }
    return target?.exams || [];
  }

  function getCustomBundles() {
    return bundlesCache.slice();
  }

  async function updateEssayScore(recordId, essayScore, newTotalScore, essayComment = "") {
    const mode = cfg().storageMode || "local";
    if (mode === "supabase" && cfg().supabase?.url && cfg().supabase?.anonKey) {
      const sb = cfg().supabase;
      const body = { essay_score: essayScore, score: newTotalScore };
      if (essayComment !== undefined) body.essay_comment = essayComment;
      const res = await fetch(`${sb.url.replace(/\/$/, "")}/rest/v1/${sb.table}?id=eq.${encodeURIComponent(recordId)}`, {
        method: "PATCH",
        headers: sbHeaders(sb, { "Content-Type": "application/json", Prefer: "return=minimal" }),
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    }
    const target = recordsCache.find((r) => r.id === recordId);
    if (target) {
      target.essayScore = essayScore;
      target.essayComment = essayComment;
      target.score = newTotalScore;
      writeLocalRecords(recordsCache);
    }
  }

  async function updateRecordScore(recordId, newTotalScore, newWrongIds) {
    const mode = cfg().storageMode || "local";
    if (mode === "supabase" && cfg().supabase?.url && cfg().supabase?.anonKey) {
      const sb = cfg().supabase;
      const res = await fetch(`${sb.url.replace(/\/$/, "")}/rest/v1/${sb.table}?id=eq.${encodeURIComponent(recordId)}`, {
        method: "PATCH",
        headers: sbHeaders(sb, { "Content-Type": "application/json", Prefer: "return=minimal" }),
        body: JSON.stringify({ score: newTotalScore, wrong_ids: newWrongIds || [] })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    }
    const target = recordsCache.find((r) => r.id === recordId);
    if (target) {
      target.score = newTotalScore;
      target.wrongIds = newWrongIds || [];
      writeLocalRecords(recordsCache);
    }
  }

  window.AppStorage = {
    initStorage,
    saveResult,
    deleteResult,
    updateEssayScore,
    updateRecordScore,
    getRecords,
    saveDraft,
    loadDraft,
    clearDraft,
    loadCustomBundles,
    loadBundleExams,
    saveCustomBundle,
    deleteCustomBundle,
    updateBundleSettings,
    updateBundleExams,
    getCustomBundles,
    uploadExamImage,
    adminSignIn,
    adminSignOut,
    getAdminSession
  };
})();
