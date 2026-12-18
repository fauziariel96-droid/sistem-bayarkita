/**
 * BayarKita - Main SPA Controller
 */

const App = {
  currentPage: "dashboard",
  activeBillCategory: "PLN",
  currentCheckedBill: null,
  activeSPPStudent: null,
  selectedProvider: PROVIDERS[0],
  activeTelcoTab: "pulsa",
  selectedProduct: PULSA_PRODUCTS[1],

  init() {
    Storage.init();
    this.applyTheme(Storage.getTheme());
    this.bindEvents();
    this.renderDashboard();
    this.renderBillCategoryTabs();
    this.renderProviderGrid();
    this.renderTelcoProducts();
    this.renderHistory();
    this.updateHeaderProfile();
  },

  bindEvents() {
    // Sidebar nav
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.addEventListener("click", () => {
        const page = btn.dataset.page;
        this.navigate(page);
        this.closeSidebar();
      });
    });

    // Phone real-time detection
    const phoneInput = document.getElementById("phoneInput");
    if (phoneInput) {
      phoneInput.addEventListener("input", () => this.onPhoneInput());
    }

    // History filters
    ["historySearch", "historyCategory", "historyDate"].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", () => this.renderHistory());
        el.addEventListener("change", () => this.renderHistory());
      }
    });
  },

  navigate(page) {
    this.currentPage = page;
    document.querySelectorAll(".page-section").forEach(sec => sec.classList.remove("active"));
    const target = document.getElementById(`page-${page}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.page === page);
    });

    const titles = {
      dashboard: ["Dashboard", "Ringkasan saldo, tagihan, dan aktivitas terbaru Anda"],
      bills: ["Bayar Tagihan", "PLN, PDAM, Internet, dan Seminar/Event dalam satu tempat"],
      spp: ["Biaya Kuliah / SPP", "Cek dan bayar beberapa cicilan semester sekaligus"],
      pulsa: ["Isi Pulsa & Paket Data", "Auto-deteksi provider dari nomor HP Anda"],
      history: ["Riwayat Transaksi", "Cari, filter, dan cetak ulang struk transaksi Anda"]
    };
    const [t, s] = titles[page] || titles.dashboard;
    document.getElementById("pageTitle").textContent = t;
    document.getElementById("pageSubtitle").textContent = s;

    if (page === "dashboard") this.renderDashboard();
    if (page === "history") this.renderHistory();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  quickGoBill(category) {
    this.navigate("bills");
    this.selectBillCategory(category);
  },

  toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
    document.getElementById("sidebarOverlay").classList.toggle("active");
  },

  closeSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("active");
  },

  applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const icon = document.getElementById("themeIcon");
    if (icon) {
      icon.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    }
  },

  toggleTheme() {
    const next = Storage.getTheme() === "dark" ? "light" : "dark";
    Storage.setTheme(next);
    this.applyTheme(next);
    this.renderChart();
    this.toast(`Mode ${next === "dark" ? "Gelap" : "Terang"} diaktifkan`, "info");
  },

  refreshAll() {
    this.updateHeaderProfile();
    this.renderDashboard();
    this.renderHistory();
    if (this.activeSPPStudent) {
      const spp = Storage.getSPP();
      this.activeSPPStudent = spp[this.activeSPPStudent.nim];
      this.renderSPPResult(this.activeSPPStudent);
    }
    if (this.currentCheckedBill) {
      const bills = Storage.getBills();
      const updated = (bills[this.activeBillCategory] || []).find(b => b.id === this.currentCheckedBill.id);
      if (updated) this.renderBillResult(updated);
    }
  },

  updateHeaderProfile() {
    const user = Storage.getUser();
    document.getElementById("headerUserName").textContent = user.nama;
    document.getElementById("headerUserNim").textContent = `NIM ${user.nim}`;
    document.getElementById("dashSaldo").textContent = this.formatRupiah(user.saldo);
  },

  // ===== DASHBOARD =====
  renderDashboard() {
    const user = Storage.getUser();
    const txs = Storage.getTransactions();
    const bills = Storage.getBills();
    const spp = Storage.getSPP();

    let unpaidCount = 0;
    Object.values(bills).forEach(arr => {
      unpaidCount += arr.filter(b => b.status === "Belum Lunas").length;
    });
    const student = spp[user.nim];
    if (student) {
      unpaidCount += student.cicilan.filter(c => c.status === "Belum Lunas").length;
    }

    const totalSpending = txs.reduce((sum, t) => sum + (Number(t.nominal) || 0), 0);

    document.getElementById("dashSaldo").textContent = this.formatRupiah(user.saldo);
    document.getElementById("dashTxCount").textContent = txs.length;
    document.getElementById("dashUnpaid").textContent = unpaidCount;
    document.getElementById("dashSpending").textContent = this.formatRupiah(totalSpending);

    // Recent transactions
    const listEl = document.getElementById("recentTxList");
    if (txs.length === 0) {
      listEl.innerHTML = `<div class="empty-state compact"><i class="fa-regular fa-folder-open"></i><p>Belum ada transaksi.</p></div>`;
    } else {
      listEl.innerHTML = txs.slice(0, 5).map(t => `
        <div class="recent-item" onclick="App.openTxDetail('${t.id}')">
          <div class="recent-icon ${this.getKindClass(t.jenis)}">
            <i class="${this.getKindIcon(t.jenis)}"></i>
          </div>
          <div class="recent-meta">
            <strong>${t.layanan}</strong>
            <small>${this.formatDate(t.tanggal)} • ${t.metode}</small>
          </div>
          <div class="recent-amount">
            <strong>${this.formatRupiah(t.nominal)}</strong>
            <span class="badge badge-success">${t.status}</span>
          </div>
        </div>
      `).join("");
    }

    this.renderChart();
  },

  renderChart() {
    const canvas = document.getElementById("spendingChart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const txs = Storage.getTransactions();
    const isDark = Storage.getTheme() === "dark";

    const categories = ["PLN", "PDAM", "Internet", "Seminar", "SPP", "Pulsa"];
    const totals = categories.map(cat =>
      txs.filter(t => t.jenis.toLowerCase().includes(cat.toLowerCase()) || (cat === "Pulsa" && t.jenis.toLowerCase().includes("data")))
         .reduce((sum, t) => sum + Number(t.nominal || 0), 0)
    );
    const maxVal = Math.max(...totals, 200000);

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(rect.width - 10, 300);
    const h = 230;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, w, h);
    const padL = 56, padR = 16, padT = 20, padB = 34;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;

    // Grid lines
    ctx.strokeStyle = isDark ? "rgba(148,163,184,0.16)" : "rgba(15,23,42,0.08)";
    ctx.fillStyle = isDark ? "#94a3b8" : "#64748b";
    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "right";

    for (let i = 0; i <= 4; i++) {
      const y = padT + (chartH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      const val = Math.round(((maxVal * (4 - i)) / 4) / 1000);
      ctx.fillText(`${val}rb`, padL - 8, y + 4);
    }

    // Bars
    const slot = chartW / categories.length;
    const barW = Math.min(slot * 0.56, 46);
    const grad = ctx.createLinearGradient(0, padT, 0, padT + chartH);
    grad.addColorStop(0, "#1E56D9");
    grad.addColorStop(1, "#0D9488");

    ctx.textAlign = "center";
    categories.forEach((cat, i) => {
      const x = padL + i * slot + (slot - barW) / 2;
      const barH = Math.max(4, (totals[i] / maxVal) * chartH);
      const y = padT + chartH - barH;

      ctx.fillStyle = grad;
      const r = 6;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + barW - r, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
      ctx.lineTo(x + barW, padT + chartH);
      ctx.lineTo(x, padT + chartH);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.fill();

      ctx.fillStyle = isDark ? "#cbd5e1" : "#334155";
      ctx.fillText(cat, x + barW / 2, h - 12);
    });
  },

  // ===== BAYAR TAGIHAN =====
  renderBillCategoryTabs() {
    const samples = {
      PLN: ["PLN10001", "PLN10002", "PLN10003", "PLN10004", "PLN10005"],
      PDAM: ["PDAM20001", "PDAM20002", "PDAM20003"],
      Internet: ["NET30001", "NET30002", "NET30003"],
      Seminar: ["SEM40001", "SEM40002", "SEM40003"]
    };
    const chips = document.getElementById("billSampleChips");
    if (chips) {
      chips.innerHTML = samples[this.activeBillCategory].map(code => `
        <button type="button" class="chip" onclick="App.fillBillSample('${code}')">${code}</button>
      `).join("");
    }
    const labelMap = {
      PLN: "Nomor Pelanggan PLN",
      PDAM: "Nomor Sambungan PDAM",
      Internet: "ID Pelanggan Internet",
      Seminar: "Kode Registrasi Seminar/Event"
    };
    const lbl = document.getElementById("billInputLabel");
    if (lbl) lbl.textContent = labelMap[this.activeBillCategory];
  },

  selectBillCategory(cat) {
    this.activeBillCategory = cat;
    this.currentCheckedBill = null;
    document.querySelectorAll(".bill-cat-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.cat === cat);
    });
    document.getElementById("billCustomerInput").value = "";
    document.getElementById("billResultBox").innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-file-invoice-dollar"></i>
        <h4>Belum ada tagihan dicek</h4>
        <p>Masukkan nomor pelanggan ${cat} atau klik salah satu contoh ID di atas untuk melihat rincian tagihan.</p>
      </div>
    `;
    this.renderBillCategoryTabs();
  },

  fillBillSample(code) {
    document.getElementById("billCustomerInput").value = code;
    this.checkBill();
  },

  checkBill() {
    const input = document.getElementById("billCustomerInput").value.trim().toUpperCase();
    const box = document.getElementById("billResultBox");

    if (!input) {
      this.toast("Nomor pelanggan wajib diisi!", "error");
      box.innerHTML = `<div class="error-state"><i class="fa-solid fa-triangle-exclamation"></i><h4>Input Kosong</h4><p>Silakan masukkan nomor pelanggan terlebih dahulu.</p></div>`;
      return;
    }

    box.innerHTML = `<div class="state-box"><div class="spinner-lg"></div><p class="muted">Mengecek tagihan ${this.activeBillCategory} untuk <strong>${input}</strong>...</p></div>`;

    setTimeout(() => {
      const bills = Storage.getBills();
      const found = (bills[this.activeBillCategory] || []).find(b => b.id === input);
      if (!found) {
        this.currentCheckedBill = null;
        this.toast("Nomor pelanggan tidak terdaftar!", "error");
        box.innerHTML = `<div class="error-state"><i class="fa-solid fa-circle-xmark"></i><h4>Data Tidak Ditemukan</h4><p>Nomor <strong>${input}</strong> tidak terdaftar pada layanan ${this.activeBillCategory}. Silakan cek kembali atau gunakan ID demo.</p></div>`;
        return;
      }
      this.currentCheckedBill = found;
      this.renderBillResult(found);
      this.toast("Tagihan ditemukan!", "success");
    }, 650);
  },

  renderBillResult(b) {
    const box = document.getElementById("billResultBox");
    const total = b.pokok + b.denda;
    const isPaid = b.status === "Lunas";

    box.innerHTML = `
      <div class="bill-card">
        <div class="bill-card-head">
          <div>
            <small>${this.activeBillCategory} • ${b.id}</small>
            <h3>${b.nama}</h3>
            <p class="muted"><i class="fa-solid fa-location-dot"></i> ${b.alamat}</p>
          </div>
          <span class="badge ${isPaid ? "badge-success" : "badge-danger"}">${b.status}</span>
        </div>
        <div class="detail-rows">
          <div><span>Keterangan</span><strong>${b.infoTambahan}</strong></div>
          <div><span>Periode Tagihan</span><strong>${b.periode}</strong></div>
          <div><span>Jatuh Tempo</span><strong>${b.jatuhTempo}</strong></div>
          <div><span>Tagihan Pokok</span><strong>${this.formatRupiah(b.pokok)}</strong></div>
          <div><span>Denda</span><strong class="${b.denda > 0 ? "text-danger" : ""}">${this.formatRupiah(b.denda)}</strong></div>
          <div class="total-row"><span>Total Pembayaran</span><strong>${this.formatRupiah(total)}</strong></div>
        </div>
        ${isPaid
          ? `<div class="alert alert-success"><i class="fa-solid fa-circle-check"></i> Tagihan ini sudah <strong>LUNAS</strong> dan tidak dapat dibayar kembali.</div>`
          : `<div class="bill-actions"><button type="button" class="btn btn-primary btn-lg" onclick="App.payCurrentBill()"><i class="fa-solid fa-credit-card"></i> Bayar Tagihan (${this.formatRupiah(total)})</button></div>`
        }
      </div>
    `;
  },

  payCurrentBill() {
    const b = this.currentCheckedBill;
    if (!b || b.status === "Lunas") return;
    const total = b.pokok + b.denda;
    const cat = this.activeBillCategory;

    Payment.open({
      jenis: cat,
      layanan: `${cat} - ${b.id} (${b.periode})`,
      nominal: total,
      detail: { nama: b.nama, info: b.alamat },
      onSuccess: () => {
        Storage.markBillPaid(cat, b.id);
      }
    });
  },

  // ===== SPP / BIAYA KULIAH =====
  fillNimSample(nim) {
    document.getElementById("nimInput").value = nim;
    this.checkSPP();
  },

  checkSPP() {
    const nim = document.getElementById("nimInput").value.trim();
    const box = document.getElementById("sppResultBox");

    if (!/^\d{10,15}$/.test(nim)) {
      this.toast("NIM harus berupa angka 10–15 digit!", "error");
      box.innerHTML = `<div class="error-state"><i class="fa-solid fa-triangle-exclamation"></i><h4>NIM Tidak Valid</h4><p>Masukkan NIM yang terdiri dari 10–15 digit angka (contoh: 231011403077).</p></div>`;
      return;
    }

    box.innerHTML = `<div class="state-box"><div class="spinner-lg"></div><p class="muted">Mengambil data tagihan SPP untuk NIM <strong>${nim}</strong>...</p></div>`;

    setTimeout(() => {
      const spp = Storage.getSPP();
      const student = spp[nim];
      if (!student) {
        this.activeSPPStudent = null;
        this.toast("Data mahasiswa tidak ditemukan!", "error");
        box.innerHTML = `<div class="error-state"><i class="fa-solid fa-user-xmark"></i><h4>NIM Tidak Terdaftar</h4><p>Gunakan NIM demo: 231011403077, 231011403088, atau 231011403099.</p></div>`;
        return;
      }
      this.activeSPPStudent = student;
      this.renderSPPResult(student);
      this.toast(`Data tagihan ${student.nama} berhasil dimuat.`, "success");
    }, 600);
  },

  renderSPPResult(student) {
    const box = document.getElementById("sppResultBox");
    box.innerHTML = `
      <div class="spp-student-bar">
        <div>
          <h3>${student.nama}</h3>
          <p class="muted">NIM ${student.nim} • ${student.prodi} • ${student.semesterAktif}</p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" onclick="App.toggleAllSPP()">Pilih Semua Belum Lunas</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:44px;">Pilih</th>
              <th>No. Tagihan</th>
              <th>Deskripsi Pembayaran</th>
              <th>Semester</th>
              <th>Nominal</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${student.cicilan.map(c => {
              const paid = c.status === "Lunas";
              return `
                <tr class="${paid ? "row-paid" : ""}">
                  <td>
                    <input type="checkbox" class="spp-check" value="${c.id}" data-nominal="${c.nominal}"
                      ${paid ? "disabled" : ""} onchange="App.updateSPPTotal()" />
                  </td>
                  <td><strong>${c.id}</strong></td>
                  <td>${c.deskripsi}</td>
                  <td>${c.semester}</td>
                  <td><strong>${this.formatRupiah(c.nominal)}</strong></td>
                  <td><span class="badge ${paid ? "badge-success" : "badge-warning"}">${c.status}</span></td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
      <div class="spp-footer-bar">
        <div>
          <small>Total Cicilan Dipilih (<span id="sppSelectedCount">0</span> item)</small>
          <h3 id="sppSelectedTotal">Rp0</h3>
        </div>
        <button type="button" class="btn btn-primary btn-lg" id="btnPaySPP" disabled onclick="App.paySelectedSPP()">
          <i class="fa-solid fa-graduation-cap"></i> Bayar Cicilan Terpilih
        </button>
      </div>
    `;
  },

  toggleAllSPP() {
    const checks = Array.from(document.querySelectorAll(".spp-check:not(:disabled)"));
    const allChecked = checks.every(c => c.checked);
    checks.forEach(c => { c.checked = !allChecked; });
    this.updateSPPTotal();
  },

  updateSPPTotal() {
    const checks = Array.from(document.querySelectorAll(".spp-check:checked"));
    const total = checks.reduce((sum, c) => sum + Number(c.dataset.nominal || 0), 0);
    document.getElementById("sppSelectedCount").textContent = checks.length;
    document.getElementById("sppSelectedTotal").textContent = this.formatRupiah(total);
    document.getElementById("btnPaySPP").disabled = checks.length === 0;
  },

  paySelectedSPP() {
    if (!this.activeSPPStudent) return;
    const checks = Array.from(document.querySelectorAll(".spp-check:checked"));
    if (checks.length === 0) return;

    const ids = checks.map(c => c.value);
    const total = checks.reduce((sum, c) => sum + Number(c.dataset.nominal || 0), 0);
    const s = this.activeSPPStudent;

    Payment.open({
      jenis: "SPP",
      layanan: `SPP ${s.nim} (${ids.length} cicilan)`,
      nominal: total,
      detail: { nama: s.nama, info: `Tagihan: ${ids.join(", ")}` },
      onSuccess: () => {
        Storage.markSPPPaid(s.nim, ids);
      }
    });
  },

  // ===== PULSA & PAKET DATA =====
  renderProviderGrid() {
    const grid = document.getElementById("providerGrid");
    if (!grid) return;
    grid.innerHTML = PROVIDERS.map(p => `
      <button type="button" class="provider-card ${this.selectedProvider.id === p.id ? "active" : ""}" onclick="App.selectProvider('${p.id}')">
        <span class="provider-dot" style="background:${p.color}">${p.short}</span>
        <strong>${p.name}</strong>
      </button>
    `).join("");
  },

  selectProvider(id) {
    const found = PROVIDERS.find(p => p.id === id);
    if (!found) return;
    this.selectedProvider = found;
    this.renderProviderGrid();
    this.updateTelcoPreview();
  },

  onPhoneInput() {
    const val = document.getElementById("phoneInput").value.replace(/\D/g, "");
    document.getElementById("phoneInput").value = val;
    const hint = document.getElementById("phoneValidationHint");

    if (val.length >= 4) {
      const prefix = val.slice(0, 4);
      const matched = PROVIDERS.find(p => p.prefixes.includes(prefix));
      if (matched) {
        this.selectedProvider = matched;
        this.renderProviderGrid();
      }
    }

    if (!val) {
      hint.textContent = "Masukkan nomor HP dimulai dengan 08 (10–13 digit).";
      hint.className = "input-hint";
    } else if (!val.startsWith("08")) {
      hint.textContent = "Nomor HP harus dimulai dengan 08.";
      hint.className = "input-hint text-danger";
    } else if (val.length < 10 || val.length > 13) {
      hint.textContent = `Panjang nomor saat ini ${val.length} digit (wajib 10–13 digit).`;
      hint.className = "input-hint text-danger";
    } else {
      hint.textContent = `Terdeteksi provider: ${this.selectedProvider.name} ✓`;
      hint.className = "input-hint text-teal";
    }

    this.updateTelcoPreview();
  },

  switchTelcoTab(tab) {
    this.activeTelcoTab = tab;
    document.querySelectorAll(".telco-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === tab);
    });
    this.selectedProduct = tab === "pulsa" ? PULSA_PRODUCTS[1] : DATA_PACKAGES[1];
    this.renderTelcoProducts();
    this.updateTelcoPreview();
  },

  renderTelcoProducts() {
    const list = this.activeTelcoTab === "pulsa" ? PULSA_PRODUCTS : DATA_PACKAGES;
    const grid = document.getElementById("telcoProductGrid");
    if (!grid) return;
    grid.innerHTML = list.map(item => `
      <button type="button" class="product-card ${this.selectedProduct.id === item.id ? "active" : ""}" onclick="App.selectTelcoProduct('${item.id}')">
        <strong>${item.label}</strong>
        <small>${item.desc}</small>
        <div class="price">${this.formatRupiah(item.harga)}</div>
      </button>
    `).join("");
    this.updateTelcoPreview();
  },

  selectTelcoProduct(id) {
    const list = this.activeTelcoTab === "pulsa" ? PULSA_PRODUCTS : DATA_PACKAGES;
    const found = list.find(i => i.id === id);
    if (!found) return;
    this.selectedProduct = found;
    this.renderTelcoProducts();
  },

  updateTelcoPreview() {
    const phone = (document.getElementById("phoneInput")?.value || "").trim();
    const isValid = /^08\d{8,11}$/.test(phone);
    document.getElementById("prevProvider").textContent = this.selectedProvider.name;
    document.getElementById("prevPhone").textContent = phone || "-";
    document.getElementById("prevProduct").textContent = this.selectedProduct.label;
    document.getElementById("prevPrice").textContent = this.formatRupiah(this.selectedProduct.harga);
    const btn = document.getElementById("btnBuyTelco");
    if (btn) btn.disabled = !isValid;
  },

  buyTelco() {
    const phone = document.getElementById("phoneInput").value.trim();
    if (!/^08\d{8,11}$/.test(phone)) {
      this.toast("Nomor HP tidak valid! Harus 10–13 digit dimulai 08.", "error");
      return;
    }
    const jenis = this.activeTelcoTab === "pulsa" ? "Pulsa" : "Paket Data";
    Payment.open({
      jenis,
      layanan: `${this.selectedProvider.name} ${this.selectedProduct.label} (${phone})`,
      nominal: this.selectedProduct.harga,
      detail: { nama: phone, info: `${this.selectedProvider.name} • ${this.selectedProduct.desc}` }
    });
  },

  // ===== RIWAYAT TRANSAKSI =====
  renderHistory() {
    const txs = Storage.getTransactions();
    const search = (document.getElementById("historySearch")?.value || "").toLowerCase().trim();
    const cat = document.getElementById("historyCategory")?.value || "all";
    const dateFilter = document.getElementById("historyDate")?.value || "";

    const filtered = txs.filter(t => {
      const matchSearch = !search ||
        t.id.toLowerCase().includes(search) ||
        t.layanan.toLowerCase().includes(search) ||
        t.metode.toLowerCase().includes(search);
      const matchCat = cat === "all" || t.jenis === cat;
      const matchDate = !dateFilter || t.tanggal.startsWith(dateFilter);
      return matchSearch && matchCat && matchDate;
    });

    const tbody = document.getElementById("historyTableBody");
    const empty = document.getElementById("historyEmpty");

    if (filtered.length === 0) {
      tbody.innerHTML = "";
      empty.style.display = "block";
      return;
    }
    empty.style.display = "none";

    tbody.innerHTML = filtered.map(t => `
      <tr>
        <td><strong>${t.id}</strong></td>
        <td>${this.formatDate(t.tanggal)}</td>
        <td><span class="badge badge-info">${t.jenis}</span></td>
        <td>${t.layanan}</td>
        <td><strong>${this.formatRupiah(t.nominal)}</strong></td>
        <td>${t.metode}</td>
        <td><span class="badge badge-success">${t.status}</span></td>
        <td class="nowrap">
          <button type="button" class="icon-btn" title="Detail" onclick="App.openTxDetail('${t.id}')"><i class="fa-regular fa-eye"></i></button>
          <button type="button" class="icon-btn" title="Cetak Struk" onclick="Payment.printReceipt('${t.id}')"><i class="fa-solid fa-print"></i></button>
        </td>
      </tr>
    `).join("");
  },

  openTxDetail(txId) {
    const tx = Storage.getTransactions().find(t => t.id === txId);
    if (!tx) return;
    document.getElementById("genericModalTitle").textContent = "Detail Transaksi";
    document.getElementById("genericModalBody").innerHTML = `
      <div class="detail-rows">
        <div><span>No. Transaksi</span><strong>${tx.id}</strong></div>
        <div><span>Tanggal</span><strong>${this.formatDate(tx.tanggal)}</strong></div>
        <div><span>Jenis</span><strong>${tx.jenis}</strong></div>
        <div><span>Layanan</span><strong>${tx.layanan}</strong></div>
        <div><span>Metode Pembayaran</span><strong>${tx.metode}</strong></div>
        <div><span>Status</span><span class="badge badge-success">${tx.status}</span></div>
        <div class="total-row"><span>Total Bayar</span><strong>${this.formatRupiah(tx.nominal)}</strong></div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" onclick="App.closeGenericModal()">Tutup</button>
        <button type="button" class="btn btn-primary" onclick="Payment.printReceipt('${tx.id}')"><i class="fa-solid fa-print"></i> Cetak Struk</button>
      </div>
    `;
    document.getElementById("genericModal").classList.add("active");
  },

  confirmClearHistory() {
    document.getElementById("genericModalTitle").textContent = "Hapus Semua Riwayat?";
    document.getElementById("genericModalBody").innerHTML = `
      <p class="muted" style="margin-bottom:18px;">Seluruh riwayat transaksi di LocalStorage akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.</p>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" onclick="App.closeGenericModal()">Batal</button>
        <button type="button" class="btn btn-danger" onclick="Storage.clearTransactions(); App.closeGenericModal(); App.refreshAll(); App.toast('Seluruh riwayat transaksi telah dihapus.', 'info');">
          <i class="fa-solid fa-trash"></i> Hapus Sekarang
        </button>
      </div>
    `;
    document.getElementById("genericModal").classList.add("active");
  },

  openProfileModal() {
    const u = Storage.getUser();
    document.getElementById("genericModalTitle").textContent = "Profil Pengguna (Simulasi)";
    document.getElementById("genericModalBody").innerHTML = `
      <div class="profile-modal-head">
        <div class="avatar-lg">${u.nama.slice(0, 2).toUpperCase()}</div>
        <div>
          <h3>${u.nama}</h3>
          <p class="muted">${u.email}</p>
          <span class="badge badge-info">NIM ${u.nim}</span>
        </div>
      </div>
      <div class="detail-rows">
        <div><span>Program Studi</span><strong>${u.prodi}</strong></div>
        <div><span>No. Telepon</span><strong>${u.telepon}</strong></div>
        <div><span>Saldo Simulasi</span><strong class="text-teal">${this.formatRupiah(u.saldo)}</strong></div>
      </div>
      <div class="modal-actions wrap">
        <button type="button" class="btn btn-teal btn-sm" onclick="App.topUpDemo(1000000)"><i class="fa-solid fa-plus"></i> Top Up +Rp1 Jt</button>
        <button type="button" class="btn btn-outline btn-sm" onclick="Storage.resetAllDemo(); App.closeGenericModal(); App.refreshAll(); App.toast('Data demo berhasil di-reset!', 'info');"><i class="fa-solid fa-rotate-left"></i> Reset Demo</button>
        <button type="button" class="btn btn-danger btn-sm" onclick="App.closeGenericModal(); App.toast('Logout simulasi berhasil.', 'info');"><i class="fa-solid fa-right-from-bracket"></i> Logout</button>
      </div>
    `;
    document.getElementById("genericModal").classList.add("active");
  },

  topUpDemo(amount) {
    const u = Storage.getUser();
    u.saldo += amount;
    Storage.saveUser(u);
    this.refreshAll();
    this.openProfileModal();
    this.toast(`Top up simulasi ${this.formatRupiah(amount)} berhasil!`, "success");
  },

  closeGenericModal() {
    document.getElementById("genericModal").classList.remove("active");
  },

  // ===== UTILITIES =====
  formatRupiah(num) {
    return "Rp" + Number(num || 0).toLocaleString("id-ID");
  },

  formatDate(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) +
           " • " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  },

  getKindIcon(jenis) {
    const j = jenis.toLowerCase();
    if (j.includes("pln")) return "fa-solid fa-bolt";
    if (j.includes("pdam")) return "fa-solid fa-droplet";
    if (j.includes("internet")) return "fa-solid fa-wifi";
    if (j.includes("seminar")) return "fa-solid fa-ticket";
    if (j.includes("spp")) return "fa-solid fa-graduation-cap";
    return "fa-solid fa-mobile-screen-button";
  },

  getKindClass(jenis) {
    const j = jenis.toLowerCase();
    if (j.includes("pln")) return "bg-amber";
    if (j.includes("pdam")) return "bg-sky";
    if (j.includes("internet")) return "bg-indigo";
    if (j.includes("seminar")) return "bg-purple";
    if (j.includes("spp")) return "bg-teal";
    return "bg-rose";
  },

  toast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = `toast toast-${type}`;
    const icons = {
      success: "fa-circle-check",
      error: "fa-circle-exclamation",
      info: "fa-circle-info"
    };
    el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${message}</span>`;
    container.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => el.remove(), 300);
    }, 3200);
  }
};

window.addEventListener("DOMContentLoaded", () => App.init());
window.addEventListener("resize", () => {
  if (App.currentPage === "dashboard") App.renderChart();
});
