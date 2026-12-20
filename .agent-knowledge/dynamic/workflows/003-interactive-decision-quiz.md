# Implementation Workflow 003: Interactive Decision Quiz

> **DO NOT MODIFY THIS FILE WHEN CREATING A WORKFLOW.** Copy its structure to `.agent-knowledge/dynamic/workflows/{incremental-number}-{workflow-summary}.md`, then complete it using verified project context.

**Status:** `COMPLETE`  
**Target Outcome:** Menghadirkan fitur **Interactive Decision Quiz** single-player di dalam Taskry yang memungkinkan pengguna memilih skenario keputusan profesional lintas 8 role dan 10 tema, menjawab dengan 4 format jawaban tanpa penilaian benar/salah, otomatis lanjut ke pertanyaan berikutnya setelah kirim jawaban, serta menyimpan dan membuka kembali rekap dan riwayat permainan melalui persistensi yang ada (IndexedDB + PostgreSQL JSONB).  
**Owner:** Primary Implementation Session  
**References:**

- [taskry.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/types/taskry.ts)
- [taskry.ts (validations)](file:///home/ughway/Debiancode/Myprojects/Taskry/src/lib/validations/taskry.ts)
- [postgres.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/lib/db/postgres.ts)
- [use-taskry.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/hooks/use-taskry.ts)
- [taskry-workspace.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/src/components/layout/taskry-workspace.tsx)
- [DESIGN.md](file:///home/ughway/Debiancode/Myprojects/Taskry/DESIGN.md)
- [LESSON.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/reports/LESSON.md)

---

## 1. Objective and Scope

### Objective

Menambahkan fitur **Interactive Decision Quiz** sebagai view terintegrasi di shell aplikasi Taskry (`WorkspaceView: "quiz"`) untuk eksplorasi pengambilan keputusan profesional secara pribadi (single-player), tanpa mekanisme benar/salah, skor, kompetisi, maupun analisis otomatis.

### In Scope

- **Model Data & Katalog Permainan (Quiz Bank):**
  - Mendukung 8 perspektif peran profesional (*role*): `Software Engineer`, `IT Manager`, `IT Product Manager`, `CEO (Chief Executive Officer)`, `CTO (Chief Technology Officer)`, `IT Operations Manager`, `Project Manager`, dan `DevOps Engineer`.
  - Mendukung 10 tema pertanyaan: `Situational`, `Problem Solving`, `Strategic Thinking`, `Risk Assessment`, `Decision Making`, `Leadership`, `Resource Allocation`, `Prioritization`, `Trade-off`, dan `Evaluation`.
  - Mendukung 4 format jawaban:
    - `single_choice` (*Single Choice*): memilih satu opsi dari daftar opsi.
    - `short_text` (*Short Text*): jawaban teks singkat (`Input`).
    - `long_text` (*Long Text*): jawaban uraian panjang (`Textarea`).
    - `yes_no` (*Yes / No*): pilihan `Ya` atau `Tidak`.
- **Alur Permainan Single-Player:**
  1. Pemain memilih permainan dari katalog (dengan filter opsional berdasarkan *role* atau tema).
  2. Pemain membaca konteks *role*, tema, dan pertanyaan lalu mengisi jawaban.
  3. Tidak ada indikator benar/salah, skor, timer wajib, atau umpan balik korektif.
  4. Begitu jawaban dikirimkan, permainan langsung berlanjut ke pertanyaan berikutnya.
  5. Setelah pertanyaan terakhir dijawab, sistem menyimpan hasil dan langsung menampilkan halaman rekap.
- **Rekap & Riwayat Permainan:**
  - Menyimpan nama permainan, tanggal dan waktu permainan, status permainan (`completed` / `in_progress` untuk sesi yang dapat dilanjutkan kembali), serta daftar lengkap pertanyaan beserta jawaban pemain (termasuk *snapshot* teks pertanyaan/role/tema agar riwayat tetap utuh meski katalog diperbarui di masa depan).
  - Menampilkan daftar riwayat permainan dan memungkinkan pengguna membuka kembali detail rekap permainan selesai secara *read-only* maupun melanjutkan sesi `in_progress`.
- **Persistensi & Sinkronisasi:**
  - Memperluas `TaskryDocument` (`schemaVersion: 1`) dengan field opsional/default `quizSessions: QuizSession[]` menggunakan `.default([])` pada Zod schema agar baris PostgreSQL JSONB lama tetap kompatibel tanpa migrasi tabel.
  - Terintegrasi dengan IndexedDB offline cache, debounce sync, dan reconciliation merge di `useTaskry`.
- **UI & Aksesibilitas:**
  - Mengikuti arah visual `DESIGN.md` (calm minimalist, token OKLCH `shadcn/ui`, light/dark theme via `next-themes`, tanpa gradien mencolok/dekorasi berlebihan).
  - Responsif desktop & mobile tanpa horizontal overflow level viewport; fokus keyboard (`--ring`) dan kontras WCAG AA.

### Out of Scope

- Sistem penilaian benar/salah, skor, poin, badge, atau persentase akurasi.
- Leaderboard, fitur multiplayer, berbagi hasil publik, atau kompetisi antar pengguna.
- Analisis atau interpretasi jawaban otomatis (baik berbasis aturan maupun LLM/AI).
- Editor CRUD untuk membuat/mengimpor paket kuis kustom (dapat dipertimbangkan sebagai workflow terpisah).
- Perubahan skema tabel PostgreSQL `taskry_state` atau penambahan endpoint REST API eksternal baru di luar `/api/tasks`.

### Assumptions and Open Questions

- **Branching (Verifikasi):** Saat dokumen ini dibuat, repository berada pada branch `main`. Sebelum memulai Stage 1, konfirmasi dan buat branch `feature/interactive-decision-quiz` dari `develop` (atau branch dasar yang disepakati) sesuai aturan di `LESSON.md`.
- **Katalog Bawaan (Asumsi):** Permainan awal disediakan sebagai katalog statis bertipe TypeScript di `src/lib/quiz/catalog.ts` sehingga dapat langsung dimainkan secara offline/PWA tanpa seeding database terpisah.
- **Snapshot Riwayat (Asumsi):** Setiap entri jawaban dalam `QuizSession` menyimpan *snapshot* teks pertanyaan, role, tema, format jawaban, dan opsi yang dipilih agar riwayat tetap akurat bila isi katalog diubah kemudian.
- **Keputusan Terkonfirmasi:**
  1. **Sesi Belum Selesai (`in_progress`):** Disetujui — sistem menyimpan status `"completed" | "in_progress"` sehingga pengguna dapat menyimpan progres dan melanjutkan sesi yang belum selesai dari daftar riwayat.
  2. **Bahasa & Cakupan Konten Awal:** Menggunakan **Bahasa Inggris** dengan **1 set komprehensif** yang mencakup seluruh 8 *role*, 10 tema, dan 4 format jawaban.
  3. **Validasi Jawaban Wajib:** **Wajib diisi** — setiap jawaban (termasuk `Short Text` dan `Long Text`) harus memiliki minimal 1 karakter non-spasi (`trimmed.length > 0`) sebelum dapat dikirim dan lanjut ke pertanyaan berikutnya.

---

## 2. Staged Execution Plan

### Stage 1: Skema Data, Tipe TypeScript & Katalog Permainan

**Objective:** Mendefinisikan kontrak data *type-safe* yang kompatibel ke belakang dengan dokumen `TaskryDocument` eksisting serta menyiapkan katalog awal Interactive Decision Quiz.

1. Tambahkan definisi tipe di `src/types/taskry.ts` (atau `src/types/quiz.ts` yang di-re-export dari `src/types/taskry.ts`):
   - `QuizRole` (8 nilai sesuai daftar peran profesional).
   - `QuizTheme` (10 nilai sesuai daftar tema pertanyaan).
   - `QuizAnswerFormat` (`"single_choice" | "short_text" | "long_text" | "yes_no"`).
   - `QuizSessionStatus` (`"in_progress" | "completed"`).
   - `QuizQuestion`, `QuizDefinition`, `QuizAnswerRecord`, dan `QuizSession`.
   - Tambahkan `quizSessions?: QuizSession[]` pada `TaskryDocument`.
2. Tambahkan skema validasi Zod di `src/lib/validations/taskry.ts` (atau `src/lib/validations/quiz.ts` yang diimpor ke `taskryDocumentSchema`):
   - `quizRoleSchema`, `quizThemeSchema`, `quizAnswerFormatSchema`, `quizSessionStatusSchema`.
   - `quizAnswerRecordSchema` dan `quizSessionSchema` dengan batas panjang teks yang aman (mis. `short_text` max 500 karakter, `long_text` max 5000 karakter).
   - Tambahkan `quizSessions: z.array(quizSessionSchema).default([])` pada `taskryDocumentSchema` dan `quizSessions: []` pada `createEmptyTaskryDocument()`.
3. Buat katalog permainan awal dan konstanta label di `src/lib/quiz/catalog.ts`:
   - Label tampilan untuk 8 `QuizRole`, 10 `QuizTheme`, dan 4 `QuizAnswerFormat`.
   - **1 set komprehensif berbahasa Inggris** yang mencakup seluruh 8 *role*, seluruh 10 tema, dan seluruh 4 format jawaban.

**Exit Criteria:**

- [ ] Dokumen `TaskryDocument` lama tanpa field `quizSessions` tetap lolos `taskryDocumentSchema.parse()` dengan default `[]`.
- [ ] Seluruh 8 role, 10 tema, dan 4 format jawaban tersedia di tipe, skema Zod, dan katalog awal.

### Stage 2: Mutasi Dokumen, Sync Merge & Helper Alur Sesi

**Objective:** Menyediakan fungsi murni yang teruji untuk mengelola siklus hidup sesi kuis dan menyinkronkannya ke IndexedDB + PostgreSQL.

1. Buat helper murni `src/lib/utils/quiz.ts` untuk:
   - Membuat objek sesi baru (`createQuizSession`).
   - Memvalidasi & mencatat jawaban berdasarkan format (`recordQuizAnswer`), termasuk *snapshot* pertanyaan dan transisi `currentQuestionIndex` otomatis ke pertanyaan berikutnya.
   - Menandai sesi selesai (`completed`) saat pertanyaan terakhir terjawab dan mencatat timestamp `completedAt`.
   - Mengurutkan riwayat permainan terbaru lebih dulu dan memformat label tanggal/waktu/status.
2. Tambahkan mutasi dokumen di `src/lib/utils/document-mutations.ts`:
   - `applySaveQuizSession(doc, session)` (insert atau update berdasarkan `id`).
   - `applyDeleteQuizSession(doc, sessionId)` (opsional untuk manajemen riwayat pribadi).
3. Periksa `src/lib/sync/merge.ts` agar penggabungan/perbandingan dokumen (`haveDocumentsEqualContent` dan `reconcileDocuments`) ikut memperhitungkan `quizSessions` berdasarkan `id` dan `updatedAt` sehingga tidak ada riwayat permainan yang hilang saat terjadi konflik `409`.
4. Perluas `src/hooks/use-taskry.ts`:
   - Tambahkan `"quiz"` ke union `WorkspaceView`.
   - Ekspos aksi `saveQuizSession` dan `deleteQuizSession` (bila diaktifkan) melalui mekanisme persistensi & sync eksisting.

**Exit Criteria:**

- [ ] Mengirim jawaban pada pertanyaan ke-`n` langsung memajukan indeks ke `n+1`, dan pertanyaan terakhir menghasilkan status `completed`.
- [ ] `reconcileDocuments` dan `haveDocumentsEqualContent` menangani perubahan `quizSessions` dengan benar tanpa menimpa perubahan task/notes.

### Stage 3: UI Katalog Permainan & Layar Sesi Interaktif

**Objective:** Membangun pengalaman bermain yang tenang, fokus, bebas penilaian benar/salah, dan responsif dengan komponen `shadcn/ui`.

1. Buat modul komponen di `src/components/quiz/`:
   - `quiz-view.tsx` — orkestrator sub-mode internal: `catalog` (daftar permainan & akses riwayat), `playing` (sesi aktif), `recap` (rekap setelah selesai), dan `history_detail` (membuka kembali sesi lama).
   - `quiz-catalog.tsx` — daftar kartu permainan (nama, ringkasan, *role* yang terlibat, tema, jumlah pertanyaan, tombol **Mulai**), serta filter ringan berdasarkan *role* / tema dan tombol/tab ke **Riwayat Permainan**.
   - `quiz-player.tsx` — tampilan satu pertanyaan per layar dengan indikator progres (`Pertanyaan X dari Y`), badge *role* dan tema, input jawaban dinamis sesuai `QuizAnswerFormat`:
     - `Single Choice`: daftar opsi radio/button yang dapat dipilih dengan klik maupun keyboard.
     - `Short Text`: `Input` satu baris dengan penghitung/batas karakter opsional.
     - `Long Text`: `Textarea` multi-baris yang nyaman untuk uraian.
     - `Yes / No`: dua tombol pilihan tegas (`Ya` / `Tidak`).
   - Pastikan setelah tombol **Kirim & Lanjut** ditekan (atau `Enter` pada input sesuai UX), jawaban langsung disimpan ke state sesi dan UI langsung berpindah ke pertanyaan berikutnya tanpa menampilkan pesan "Benar/Salah".
2. Tambahkan mekanisme simpan progres otomatis (`in_progress`) dan konfirmasi ringan ketika pemain keluar di tengah sesi agar pengguna dapat melanjutkan kembali dari Riwayat Permainan tanpa kehilangan jawaban.

**Exit Criteria:**

- [ ] Seluruh 4 format jawaban berfungsi baik dengan mouse maupun keyboard.
- [ ] Tidak ada teks, warna, ikon, atau logika penilaian benar/salah, skor, maupun leaderboard di seluruh komponen UI.
- [ ] Pengiriman jawaban langsung memajukan layar ke pertanyaan berikutnya hingga halaman rekap.

### Stage 4: Rekap Jawaban, Riwayat Permainan & Integrasi Navigasi

**Objective:** Menyediakan penyimpanan dan peninjauan kembali hasil permainan serta menautkan fitur ke navigasi utama Taskry.

1. Buat komponen `src/components/quiz/quiz-recap.tsx`:
   - Menampilkan header ringkas: nama permainan, tanggal & waktu permainan, status (`Selesai` / `Sedang Berjalan`), dan jumlah pertanyaan terjawab.
   - Menampilkan daftar lengkap pertanyaan beserta *role*, tema, format jawaban, dan jawaban yang diberikan pemain (tanpa label skor/evaluasi).
   - Menyediakan aksi **Kembali ke Daftar Permainan** dan **Lihat Riwayat**.
2. Buat komponen `src/components/quiz/quiz-history-list.tsx`:
   - Menampilkan daftar seluruh sesi tersimpan (nama permainan, tanggal & waktu, status, jumlah pertanyaan).
   - Menyediakan aksi klik untuk membuka kembali detail rekap permainan selesai (`quiz-recap.tsx` mode *read-only*) atau tombol **Lanjutkan** untuk sesi berstatus `in_progress`, serta *empty state* yang jelas bila belum ada riwayat.
   - (Opsional) Aksi hapus entri riwayat dengan konfirmasi untuk kebersihan data pribadi.
3. Daftarkan tab navigasi `Quiz` (mis. ikon `MessageSquareQuote` atau `Compass` dari `lucide-react`) pada `navItems` dan `renderMainContent()` di `src/components/layout/taskry-workspace.tsx`.
4. Pastikan tidak ada horizontal overflow pada viewport desktop maupun mobile dan dukungan light/dark mode berjalan selaras dengan `DESIGN.md`.

**Exit Criteria:**

- [ ] Setelah permainan selesai, rekap langsung tampil dan entri baru muncul di Riwayat Permainan.
- [ ] Setelah reload halaman (persistensi lokal/remote), riwayat permainan tetap tersedia dan dapat dibuka kembali.
- [ ] Navigasi `My Week`, `Notes`, `Quiz`, dan `Settings` berpindah mulus tanpa mengganggu state masing-masing.

### Stage 5: Pengujian & Verifikasi Kualitas

**Objective:** Memverifikasi integritas skema, logika sesi, sinkronisasi, build produksi, dan alur pengguna end-to-end tanpa merusak baseline test yang ada.

1. Tambahkan unit test baru di `tests/quiz.test.ts` (tanpa memodifikasi assertion pada file `tests/*.test.ts` yang sudah ada):
   - Parsing `TaskryDocument` lama tanpa `quizSessions` menghasilkan `[]`.
   - Validasi batas panjang dan enum `QuizRole`, `QuizTheme`, `QuizAnswerFormat`, `QuizSessionStatus`.
   - Alur lengkap mulai sesi → jawab 4 format → auto-advance → status `completed` → riwayat tersimpan.
   - Penggabungan `reconcileDocuments` dan `haveDocumentsEqualContent` untuk `quizSessions`.
2. Jalankan pemeriksaan lokal:
   - `pnpm test`
   - `pnpm typecheck`
   - `pnpm lint`
   - `pnpm build`
3. Verifikasi `git diff --stat -- tests/` untuk memastikan baseline test eksisting tetap utuh.
4. *(Opsional / Tier 2 Isolated QA sesuai `ORCA-ORCHESTRATION.md`)* Lakukan uji E2E/browser desktop & mobile (menggunakan `tester.md` / terminal mode) untuk skenario penuh: pilih kuis → jawab ke-4 tipe → selesai → reload → buka riwayat → cek dark/light mode & tidak ada overflow.

**Exit Criteria:**

- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint`, dan `pnpm build` semuanya lulus tanpa error.
- [ ] Tidak ada assertion lama di `tests/` yang diubah atau dilemahkan.
- [ ] Seluruh alur pengguna utama terverifikasi bekerja di desktop dan mobile.

---

## 3. Dependencies, Risks, and Rollback

### Dependencies

- Dependensi UI & ikon yang sudah tersedia: `lucide-react`, `radix-ui`, `shadcn/ui` (`Button`, `Input`, `Textarea`, `Badge`, `Dialog`).
- Skema validasi `zod` v4 (`src/lib/validations/taskry.ts`).
- Infrastruktur persistensi & sync eksisting (`src/lib/db/indexed-db.ts`, `src/lib/db/postgres.ts`, `src/lib/sync/engine.ts`, `src/lib/sync/merge.ts`).

### Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Dokumen PostgreSQL JSONB lama tidak memiliki `quizSessions` | Error validasi Zod saat load | Gunakan `.default([])` di `taskryDocumentSchema` dan fallback `document.quizSessions ?? []` di UI |
| Konflik sync `409` menimpa riwayat kuis atau task | Kehilangan data permainan | Perbarui `reconcileDocuments` & `haveDocumentsEqualContent` di `src/lib/sync/merge.ts` dengan merge berbasis `id` + `updatedAt` |
| Ukuran dokumen JSONB membengkak jika pengguna menyimpan sangat banyak uraian panjang | Payload `/api/tasks` membesar | Terapkan batas panjang input (`short_text` ≤ 500, `long_text` ≤ 5000 karakter) dan sediakan opsi hapus riwayat bila diperlukan |
| Perubahan teks pertanyaan katalog merusak konteks riwayat lama | Rekap historis membingungkan | Simpan *snapshot* pertanyaan, role, tema, dan format jawaban pada setiap `QuizAnswerRecord` |
| Salah ketik/navigasi keluar tidak sengaja saat sesi berlangsung | Jawaban sesi aktif hilang | Tampilkan dialog konfirmasi saat keluar di tengah sesi |

### Rollback or Recovery

Semua perubahan bersifat *additive* dan *backward-compatible* pada `document JSONB`. Jika fitur perlu dibatalkan, revert branch `feature/interactive-decision-quiz` akan mengembalikan UI dan logika ke kondisi semula tanpa migrasi rollback PostgreSQL (field `quizSessions` lama yang mungkin tersimpan akan diabaikan secara aman atau tetap kompatibel).

---

## 4. Verification and Acceptance Criteria

| Check | Method | Acceptance Criteria |
| --- | --- | --- |
| Kompatibilitas skema | `tests/quiz.test.ts` (`pnpm test`) | Dokumen tanpa `quizSessions` ter-parse dengan `quizSessions: []`; semua 8 role, 10 tema, 4 format, dan status tervalidasi |
| Alur permainan & auto-advance | Unit test + uji manual/E2E | Mulai permainan → jawab 4 tipe → langsung lanjut tanpa benar/salah → selesai menampilkan rekap |
| Persistensi & buka ulang riwayat | Uji manual/E2E (reload browser) | Rekap menyimpan nama permainan, tanggal/waktu, status, daftar pertanyaan & jawaban; riwayat dapat dibuka kembali setelah reload |
| Batasan produk (non-kompetitif) | Audit UI & review diff | Tidak ada penilaian benar/salah, skor, leaderboard, maupun analisis otomatis |
| Type safety | `pnpm typecheck` | `tsc --noEmit` keluar dengan status `0` |
| Linting | `pnpm lint` | `eslint` keluar dengan status `0` |
| Production build | `pnpm build` | Build Next.js produksi + Serwist SW berhasil |
| Integritas test eksisting | `git diff --stat -- tests/` | Tidak ada file test eksisting yang diubah/dilemahkan |

---

## 5. Completion and Handoff

- [ ] Seluruh *exit criteria* per stage dan *acceptance criteria* terpenuhi.
- [ ] Dokumentasi hidup terkait (mis. `DESIGN.md` / `DATABASE.md` jika field baru didokumentasikan) diperbarui secara proporsional.
- [ ] Laporan tugas bernomor baru di `.agent-knowledge/dynamic/reports/tasks/` dibuat dan diperbarui sesuai `TASKS-TEMPLATE.md`.

Transisi berikutnya: konfirmasi branch dasar untuk membuat `feature/interactive-decision-quiz`, lalu mulai eksekusi Stage 1.
