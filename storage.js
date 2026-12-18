/**
 * BayarKita - LocalStorage Persistence Manager
 */

const STORAGE_KEYS = {
  USER: "bayarkita_user_v1",
  TRANSACTIONS: "bayarkita_transactions_v1",
  BILLS: "bayarkita_bills_v1",
  SPP: "bayarkita_spp_v1",
  THEME: "bayarkita_theme_v1"
};

const Storage = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.USER)) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(DEFAULT_USER));
    }
    if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(INITIAL_TRANSACTIONS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.BILLS)) {
      localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(BILL_DATA));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SPP)) {
      localStorage.setItem(STORAGE_KEYS.SPP, JSON.stringify(SPP_STUDENTS));
    }
  },

  getUser() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER)) || { ...DEFAULT_USER };
    } catch {
      return { ...DEFAULT_USER };
    }
  },

  saveUser(user) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },

  getTransactions() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) || [];
    } catch {
      return [];
    }
  },

  addTransaction(tx) {
    const list = this.getTransactions();
    list.unshift(tx);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(list));
    return list;
  },

  clearTransactions() {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([]));
  },

  getBills() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.BILLS)) || BILL_DATA;
    } catch {
      return BILL_DATA;
    }
  },

  markBillPaid(category, billId) {
    const bills = this.getBills();
    if (!bills[category]) return;
    const item = bills[category].find(b => b.id === billId);
    if (item) {
      item.status = "Lunas";
      localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
    }
  },

  getSPP() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.SPP)) || SPP_STUDENTS;
    } catch {
      return SPP_STUDENTS;
    }
  },

  markSPPPaid(nim, installmentIds) {
    const spp = this.getSPP();
    if (!spp[nim]) return;
    spp[nim].cicilan.forEach(c => {
      if (installmentIds.includes(c.id)) {
        c.status = "Lunas";
      }
    });
    localStorage.setItem(STORAGE_KEYS.SPP, JSON.stringify(spp));
  },

  getTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || "light";
  },

  setTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  },

  resetAllDemo() {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(DEFAULT_USER));
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(INITIAL_TRANSACTIONS));
    localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(BILL_DATA));
    localStorage.setItem(STORAGE_KEYS.SPP, JSON.stringify(SPP_STUDENTS));
  }
};
