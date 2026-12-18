/**
 * BayarKita - Payment Engine (VA, QRIS with 5-min timer, Teller/Kasir, Receipt & Print)
 */

const Payment = {
  currentPayload: null,
  selectedMethod: "va",
  selectedBank: "BCA",
  qrisTimer: null,
  qrisSecondsLeft: 300,
  generatedCode: "",

  open(payload) {
    this.currentPayload = payload;
    this.selectedMethod = "va";
    this.selectedBank = "BCA";
    this.stopTimer();
    this.generatedCode = this.generateVA(this.selectedBank);

    const modal = document.getElementById("paymentModal");
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
    this.renderStep("method");
  },

  close() {
    this.stopTimer();
    document.getElementById("paymentModal").classList.remove("active");
    document.body.style.overflow = "";
    this.currentPayload = null;
  },

  stopTimer() {
    if (this.qrisTimer) {
      clearInterval(this.qrisTimer);
      this.qrisTimer = null;
    }
  },

  generateVA(bank) {
    const prefixes = { BCA: "88019", BNI: "82770", Mandiri: "89508", BRI: "26215" };
    const rand = Math.floor(100000000 + Math.random() * 900000000);
    return (prefixes[bank] || "88000") + String(rand).slice(0, 9);
  },

  generateTellerCode() {
    return "BYK" + Math.floor(100000000 + Math.random() * 900000000);
  },

  generateTxId() {
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    const dateStr = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const rand = Math.floor(100 + Math.random() * 900);
    return `BYK-${dateStr}-${rand}`;
  },

  getMethodLabel() {
    if (this.selectedMethod === "va") return `Virtual Account ${this.selectedBank}`;
    if (this.selectedMethod === "qris") return "QRIS";
    return "Teller / Kasir";
  },

  startQrisTimer() {
    this.stopTimer();
    this.qrisSecondsLeft = 300; // 5 minutes
    const updateEl = () => {
      const el = document.getElementById("qrisCountdown");
      if (!el) return;
      const m = String(Math.floor(this.qrisSecondsLeft / 60)).padStart(2, "0");
      const s = String(this.qrisSecondsLeft % 60).padStart(2, "0");
      el.textContent = `${m}:${s}`;
    };
    updateEl();
    this.qrisTimer = setInterval(() => {
      this.qrisSecondsLeft--;
      if (this.qrisSecondsLeft <= 0) {
        this.stopTimer();
        const el = document.getElementById("qrisCountdown");
        if (el) el.textContent = "00:00 (Kedaluwarsa)";
        App.toast("Waktu pembayaran QRIS habis, silakan buat ulang.", "error");
      } else {
        updateEl();
      }
    }, 1000);
  },

  generateSimulatedQR() {
    // Deterministic crisp SVG QR pattern for visual realism
    const size = 21;
    const cell = 8;
    let rects = "";
    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        let filled = false;
        if (isFinder(r, c)) {
          const lr = r >= size - 7 ? r - (size - 7) : r;
          const lc = c >= size - 7 ? c - (size - 7) : c;
          filled =
            lr === 0 || lr === 6 || lc === 0 || lc === 6 ||
            (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
        } else {
          filled = ((r * 37 + c * 17 + r * c) % 3 === 0) || ((r + c * 5) % 7 === 0);
        }
        if (filled) {
          rects += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="#0B1E3D"/>`;
        }
      }
    }
    const dim = size * cell;
    return `<svg viewBox="0 0 ${dim} ${dim}" width="176" height="176" xmlns="http://www.w3.org/2000/svg" style="background:#fff;padding:10px;border-radius:12px;border:1px solid #e2e8f0;">${rects}</svg>`;
  },

  renderStep(step, tx = null) {
    const body = document.getElementById("paymentModalBody");
    const p = this.currentPayload;
    if (!p && !tx) return;

    if (step === "method") {
      this.stopTimer();
      let detailHtml = "";
      if (this.selectedMethod === "va") {
        detailHtml = `
          <div class="bank-grid">
            ${["BCA", "BNI", "Mandiri", "BRI"].map(b => `
              <button type="button" class="bank-pill ${this.selectedBank === b ? "active" : ""}" onclick="Payment.selectBank('${b}')">
                ${b}
              </button>
            `).join("")}
          </div>
          <div class="payment-code-box">
            <div>
              <small>Nomor Virtual Account ${this.selectedBank}</small>
              <div class="code-value">${this.generatedCode}</div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="Payment.copyCode('${this.generatedCode}')">
              <i class="fa-regular fa-copy"></i> Salin
            </button>
          </div>
          <div class="instruction-list">
            <strong>Instruksi Pembayaran:</strong>
            <ol>
              <li>Buka aplikasi Mobile Banking / ATM ${this.selectedBank}.</li>
              <li>Pilih menu Transfer &gt; Virtual Account Billing.</li>
              <li>Masukkan nomor VA di atas dan pastikan nominal sesuai.</li>
              <li>Klik tombol <em>Lanjutkan ke Konfirmasi</em> di bawah untuk simulasi.</li>
            </ol>
          </div>
        `;
      } else if (this.selectedMethod === "qris") {
        detailHtml = `
          <div class="qris-box">
            ${this.generateSimulatedQR()}
            <div class="qris-meta">
              <span class="badge badge-info">QRIS BayarKita</span>
              <div class="qris-timer"><i class="fa-regular fa-clock"></i> Berlaku: <strong id="qrisCountdown">05:00</strong></div>
              <small>Scan menggunakan GoPay, OVO, DANA, ShopeePay, atau Mobile Banking Anda.</small>
            </div>
          </div>
        `;
      } else {
        detailHtml = `
          <div class="payment-code-box">
            <div>
              <small>Kode Pembayaran Teller / Kasir</small>
              <div class="code-value">${this.generatedCode}</div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="Payment.copyCode('${this.generatedCode}')">
              <i class="fa-regular fa-copy"></i> Salin
            </button>
          </div>
          <div class="instruction-list">
            <strong>Lokasi Pembayaran Simulasi:</strong>
            <ul>
              <li><i class="fa-solid fa-store"></i> Indomaret & Alfamart Terdekat</li>
              <li><i class="fa-solid fa-building-columns"></i> Teller Bank BCA, BNI, Mandiri, BRI</li>
              <li><i class="fa-solid fa-envelope-open-text"></i> Kantor Pos Indonesia</li>
            </ul>
          </div>
        `;
      }

      body.innerHTML = `
        <div class="pay-summary-mini">
          <div>
            <small>${p.jenis} • ${p.layanan}</small>
            <h3>${App.formatRupiah(p.nominal)}</h3>
          </div>
          <span class="badge badge-warning">Menunggu Metode</span>
        </div>

        <label class="field-label">Pilih Metode Pembayaran</label>
        <div class="method-tabs">
          <button type="button" class="method-tab ${this.selectedMethod === "va" ? "active" : ""}" onclick="Payment.selectMethod('va')">
            <i class="fa-solid fa-building-columns"></i><span>Virtual Account</span>
          </button>
          <button type="button" class="method-tab ${this.selectedMethod === "qris" ? "active" : ""}" onclick="Payment.selectMethod('qris')">
            <i class="fa-solid fa-qrcode"></i><span>QRIS</span>
          </button>
          <button type="button" class="method-tab ${this.selectedMethod === "teller" ? "active" : ""}" onclick="Payment.selectMethod('teller')">
            <i class="fa-solid fa-cash-register"></i><span>Teller / Kasir</span>
          </button>
        </div>

        <div class="method-detail">${detailHtml}</div>

        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" onclick="Payment.close()">Batal</button>
          <button type="button" class="btn btn-primary" onclick="Payment.renderStep('confirm')">
            Lanjutkan ke Konfirmasi <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      `;

      if (this.selectedMethod === "qris") this.startQrisTimer();
      return;
    }

    if (step === "confirm") {
      this.stopTimer();
      const user = Storage.getUser();
      const sisaSaldo = user.saldo - p.nominal;
      body.innerHTML = `
        <div class="confirm-box">
          <div class="confirm-icon"><i class="fa-solid fa-shield-halved"></i></div>
          <h3>Konfirmasi Pembayaran</h3>
          <p class="muted">Periksa kembali detail transaksi simulasi Anda sebelum melanjutkan.</p>
          <div class="detail-rows">
            <div><span>Jenis Layanan</span><strong>${p.jenis}</strong></div>
            <div><span>Deskripsi</span><strong>${p.layanan}</strong></div>
            <div><span>Nama / Tujuan</span><strong>${p.detail?.nama || "-"}</strong></div>
            <div><span>Metode Bayar</span><strong>${this.getMethodLabel()}</strong></div>
            <div><span>Total Bayar</span><strong class="text-primary">${App.formatRupiah(p.nominal)}</strong></div>
            <div><span>Saldo Setelah Bayar</span><strong class="${sisaSaldo < 0 ? "text-danger" : ""}">${App.formatRupiah(sisaSaldo)}</strong></div>
          </div>
          ${sisaSaldo < 0 ? `<div class="alert alert-error"><i class="fa-solid fa-circle-exclamation"></i> Saldo simulasi Anda tidak mencukupi. Anda dapat melakukan Top Up di menu Profil.</div>` : ""}
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" onclick="Payment.renderStep('method')">
            <i class="fa-solid fa-arrow-left"></i> Kembali
          </button>
          <button type="button" class="btn btn-teal" onclick="Payment.processPayment()" ${sisaSaldo < 0 ? "disabled" : ""}>
            <i class="fa-solid fa-lock"></i> Bayar Sekarang
          </button>
        </div>
      `;
      return;
    }

    if (step === "loading") {
      body.innerHTML = `
        <div class="state-box">
          <div class="spinner-lg"></div>
          <h3>Memproses Pembayaran...</h3>
          <p class="muted">Mohon tunggu sebentar, sistem sedang memverifikasi transaksi simulasi Anda.</p>
        </div>
      `;
      return;
    }

    if (step === "success" && tx) {
      body.innerHTML = `
        <div class="success-box">
          <div class="success-badge"><i class="fa-solid fa-check"></i></div>
          <h3>Pembayaran Berhasil!</h3>
          <p class="muted">Transaksi simulasi telah tersimpan di riwayat LocalStorage.</p>
          <div class="receipt-card" id="printableReceipt">
            <div class="receipt-head">
              <strong>BAYARKITA</strong>
              <span>Bukti Pembayaran Simulasi</span>
            </div>
            <div class="detail-rows">
              <div><span>No. Transaksi</span><strong>${tx.id}</strong></div>
              <div><span>Tanggal</span><strong>${App.formatDate(tx.tanggal)}</strong></div>
              <div><span>Jenis</span><strong>${tx.jenis}</strong></div>
              <div><span>Layanan</span><strong>${tx.layanan}</strong></div>
              <div><span>Metode</span><strong>${tx.metode}</strong></div>
              <div><span>Status</span><span class="badge badge-success">Berhasil</span></div>
              <div class="total-row"><span>Total Dibayar</span><strong>${App.formatRupiah(tx.nominal)}</strong></div>
            </div>
            <div class="receipt-foot">Terima kasih telah menggunakan BayarKita • Dokumen Simulasi UAS</div>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" onclick="Payment.printReceipt('${tx.id}')">
            <i class="fa-solid fa-print"></i> Cetak Struk
          </button>
          <button type="button" class="btn btn-primary" onclick="Payment.close(); App.navigate('history')">
            Lihat Riwayat
          </button>
        </div>
      `;
    }
  },

  selectMethod(method) {
    this.selectedMethod = method;
    if (method === "va") this.generatedCode = this.generateVA(this.selectedBank);
    if (method === "teller") this.generatedCode = this.generateTellerCode();
    this.renderStep("method");
  },

  selectBank(bank) {
    this.selectedBank = bank;
    this.generatedCode = this.generateVA(bank);
    this.renderStep("method");
  },

  copyCode(code) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    App.toast(`Kode ${code} disalin ke clipboard!`, "success");
  },

  processPayment() {
    const p = this.currentPayload;
    if (!p) return;
    this.renderStep("loading");

    setTimeout(() => {
      const user = Storage.getUser();
      user.saldo = Math.max(0, user.saldo - p.nominal);
      Storage.saveUser(user);

      const tx = {
        id: this.generateTxId(),
        tanggal: new Date().toISOString(),
        jenis: p.jenis,
        layanan: p.layanan,
        nominal: p.nominal,
        metode: this.getMethodLabel(),
        status: "Berhasil",
        detail: p.detail || {}
      };
      Storage.addTransaction(tx);

      if (typeof p.onSuccess === "function") {
        p.onSuccess(tx);
      }

      App.refreshAll();
      this.renderStep("success", tx);
      App.toast("Pembayaran berhasil disimpan!", "success");
    }, 1500);
  },

  printReceipt(txId) {
    const tx = Storage.getTransactions().find(t => t.id === txId);
    if (!tx) return;
    const win = window.open("", "_blank", "width=460,height=640");
    if (!win) {
      window.print();
      return;
    }
    win.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Struk ${tx.id} - BayarKita</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; padding: 28px; color: #0f172a; }
          .box { border: 1.5px dashed #94a3b8; border-radius: 12px; padding: 24px; max-width: 380px; margin: auto; }
          h2 { margin: 0 0 4px; color: #0B1E3D; text-align: center; }
          p.sub { margin: 0 0 18px; text-align: center; font-size: 12px; color: #64748b; }
          .row { display: flex; justify-content: space-between; margin: 10px 0; font-size: 13px; gap: 12px; }
          .row span { color: #64748b; }
          .total { border-top: 1px solid #cbd5e1; padding-top: 12px; margin-top: 14px; font-size: 16px; font-weight: 700; color: #0D9488; }
          .foot { margin-top: 20px; text-align: center; font-size: 11px; color: #64748b; }
        </style>
      </head>
      <body onload="window.print()">
        <div class="box">
          <h2>BAYARKITA</h2>
          <p class="sub">Bukti Pembayaran Digital (Simulasi UAS)</p>
          <div class="row"><span>No. Transaksi</span><strong>${tx.id}</strong></div>
          <div class="row"><span>Tanggal</span><strong>${App.formatDate(tx.tanggal)}</strong></div>
          <div class="row"><span>Jenis Layanan</span><strong>${tx.jenis}</strong></div>
          <div class="row"><span>Layanan</span><strong>${tx.layanan}</strong></div>
          <div class="row"><span>Metode</span><strong>${tx.metode}</strong></div>
          <div class="row"><span>Status</span><strong>${tx.status}</strong></div>
          <div class="row total"><span>Total Bayar</span><span>${App.formatRupiah(tx.nominal)}</span></div>
          <div class="foot">Terima kasih telah menggunakan BayarKita.<br/>Simpan struk ini sebagai bukti pembayaran yang sah (simulasi).</div>
        </div>
      </body>
      </html>
    `);
    win.document.close();
  }
};
