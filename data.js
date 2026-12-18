/**
 * BayarKita - Data Dummy & Master Data
 * Seluruh data di bawah ini bersifat simulasi untuk kebutuhan UAS Pemrograman Web II.
 */

const DEFAULT_USER = {
  nama: "Andi Pratama",
  nim: "231011403077",
  email: "andi.pratama@mahasiswa.ac.id",
  telepon: "081234567890",
  prodi: "Teknik Informatika",
  saldo: 5000000
};

const BILL_DATA = {
  PLN: [
    {
      id: "PLN10001",
      nama: "Budi Santoso",
      alamat: "Jl. Merdeka No. 12, Bandung",
      periode: "Desember 2026",
      pokok: 245000,
      denda: 0,
      jatuhTempo: "20 Des 2026",
      status: "Belum Lunas",
      infoTambahan: "Daya 1300 VA • Pascabayar"
    },
    {
      id: "PLN10002",
      nama: "Siti Rahmawati",
      alamat: "Jl. Dago Atas No. 45, Bandung",
      periode: "Desember 2026",
      pokok: 412000,
      denda: 15000,
      jatuhTempo: "15 Des 2026",
      status: "Belum Lunas",
      infoTambahan: "Daya 2200 VA • Pascabayar"
    },
    {
      id: "PLN10003",
      nama: "Hendra Wijaya",
      alamat: "Komp. Permata Hijau Blok B3, Cimahi",
      periode: "Desember 2026",
      pokok: 178500,
      denda: 0,
      jatuhTempo: "22 Des 2026",
      status: "Belum Lunas",
      infoTambahan: "Daya 900 VA • Pascabayar"
    },
    {
      id: "PLN10004",
      nama: "Dewi Lestari",
      alamat: "Jl. Soekarno Hatta No. 188, Bandung",
      periode: "November 2026",
      pokok: 320000,
      denda: 0,
      jatuhTempo: "20 Nov 2026",
      status: "Lunas",
      infoTambahan: "Daya 1300 VA • Pascabayar"
    },
    {
      id: "PLN10005",
      nama: "Rizky Maulana",
      alamat: "Jl. Buah Batu No. 77, Bandung",
      periode: "Desember 2026",
      pokok: 560000,
      denda: 25000,
      jatuhTempo: "10 Des 2026",
      status: "Belum Lunas",
      infoTambahan: "Daya 3500 VA • Pascabayar"
    }
  ],
  PDAM: [
    {
      id: "PDAM20001",
      nama: "Budi Santoso",
      alamat: "Jl. Merdeka No. 12, Bandung",
      periode: "Desember 2026",
      pokok: 85000,
      denda: 0,
      jatuhTempo: "25 Des 2026",
      status: "Belum Lunas",
      infoTambahan: "Pemakaian 18 m³ • Golongan R2"
    },
    {
      id: "PDAM20002",
      nama: "Nadia Kusuma",
      alamat: "Jl. Setiabudi No. 91, Bandung",
      periode: "Desember 2026",
      pokok: 112000,
      denda: 10000,
      jatuhTempo: "14 Des 2026",
      status: "Belum Lunas",
      infoTambahan: "Pemakaian 24 m³ • Golongan R2"
    },
    {
      id: "PDAM20003",
      nama: "Fajar Nugroho",
      alamat: "Jl. Asia Afrika No. 34, Bandung",
      periode: "November 2026",
      pokok: 74000,
      denda: 0,
      jatuhTempo: "20 Nov 2026",
      status: "Lunas",
      infoTambahan: "Pemakaian 15 m³ • Golongan R1"
    }
  ],
  Internet: [
    {
      id: "NET30001",
      nama: "Andi Pratama",
      alamat: "Jl. Dipatiukur No. 22, Bandung",
      periode: "Desember 2026",
      pokok: 349000,
      denda: 0,
      jatuhTempo: "20 Des 2026",
      status: "Belum Lunas",
      infoTambahan: "FiberNet 50 Mbps • Unlimited"
    },
    {
      id: "NET30002",
      nama: "Rina Amelia",
      alamat: "Jl. Cihampelas No. 110, Bandung",
      periode: "Desember 2026",
      pokok: 455000,
      denda: 20000,
      jatuhTempo: "12 Des 2026",
      status: "Belum Lunas",
      infoTambahan: "FiberNet 100 Mbps + TV"
    },
    {
      id: "NET30003",
      nama: "Dimas Saputra",
      alamat: "Jl. Kopo Permai Blok C1, Bandung",
      periode: "November 2026",
      pokok: 299000,
      denda: 0,
      jatuhTempo: "20 Nov 2026",
      status: "Lunas",
      infoTambahan: "FiberNet 30 Mbps • Unlimited"
    }
  ],
  Seminar: [
    {
      id: "SEM40001",
      nama: "Andi Pratama",
      alamat: "Universitas Teknologi Nusantara - Aula Utama",
      periode: "22 Des 2026",
      pokok: 75000,
      denda: 0,
      jatuhTempo: "21 Des 2026",
      status: "Belum Lunas",
      infoTambahan: "Seminar Nasional AI & Web Modern 2026"
    },
    {
      id: "SEM40002",
      nama: "Putri Maharani",
      alamat: "Gedung Serbaguna Kampus Lt. 3",
      periode: "28 Des 2026",
      pokok: 120000,
      denda: 0,
      jatuhTempo: "26 Des 2026",
      status: "Belum Lunas",
      infoTambahan: "Workshop UI/UX & Design System"
    },
    {
      id: "SEM40003",
      nama: "Yoga Pratama",
      alamat: "Auditorium Fakultas Teknik",
      periode: "10 Des 2026",
      pokok: 50000,
      denda: 0,
      jatuhTempo: "08 Des 2026",
      status: "Lunas",
      infoTambahan: "Talkshow Cybersecurity Campus"
    }
  ]
};

const SPP_STUDENTS = {
  "231011403077": {
    nim: "231011403077",
    nama: "Andi Pratama",
    prodi: "Teknik Informatika (S1)",
    fakultas: "Ilmu Komputer",
    semesterAktif: "Ganjil 2026/2027",
    cicilan: [
      { id: "SPP-077-01", deskripsi: "Registrasi & Her-Registrasi Semester", semester: "Ganjil 2026/2027", nominal: 500000, status: "Lunas" },
      { id: "SPP-077-02", deskripsi: "UKT / SPP Cicilan ke-1 (Agustus)", semester: "Ganjil 2026/2027", nominal: 1250000, status: "Lunas" },
      { id: "SPP-077-03", deskripsi: "UKT / SPP Cicilan ke-2 (September)", semester: "Ganjil 2026/2027", nominal: 1250000, status: "Lunas" },
      { id: "SPP-077-04", deskripsi: "UKT / SPP Cicilan ke-3 (Oktober)", semester: "Ganjil 2026/2027", nominal: 1250000, status: "Belum Lunas" },
      { id: "SPP-077-05", deskripsi: "UKT / SPP Cicilan ke-4 (November)", semester: "Ganjil 2026/2027", nominal: 1250000, status: "Belum Lunas" },
      { id: "SPP-077-06", deskripsi: "Biaya Praktikum Pemrograman Web II", semester: "Ganjil 2026/2027", nominal: 350000, status: "Belum Lunas" },
      { id: "SPP-077-07", deskripsi: "UKT / SPP Cicilan ke-5 (Desember / UAS)", semester: "Ganjil 2026/2027", nominal: 1250000, status: "Belum Lunas" }
    ]
  },
  "231011403088": {
    nim: "231011403088",
    nama: "Siti Nurhaliza",
    prodi: "Sistem Informasi (S1)",
    fakultas: "Ilmu Komputer",
    semesterAktif: "Ganjil 2026/2027",
    cicilan: [
      { id: "SPP-088-01", deskripsi: "Registrasi & Her-Registrasi Semester", semester: "Ganjil 2026/2027", nominal: 500000, status: "Lunas" },
      { id: "SPP-088-02", deskripsi: "UKT / SPP Cicilan ke-1", semester: "Ganjil 2026/2027", nominal: 1100000, status: "Lunas" },
      { id: "SPP-088-03", deskripsi: "UKT / SPP Cicilan ke-2", semester: "Ganjil 2026/2027", nominal: 1100000, status: "Belum Lunas" },
      { id: "SPP-088-04", deskripsi: "UKT / SPP Cicilan ke-3", semester: "Ganjil 2026/2027", nominal: 1100000, status: "Belum Lunas" },
      { id: "SPP-088-05", deskripsi: "Biaya Lab Basis Data", semester: "Ganjil 2026/2027", nominal: 300000, status: "Belum Lunas" },
      { id: "SPP-088-06", deskripsi: "UKT / SPP Cicilan ke-4 (UAS)", semester: "Ganjil 2026/2027", nominal: 1100000, status: "Belum Lunas" }
    ]
  },
  "231011403099": {
    nim: "231011403099",
    nama: "Bagas Kara",
    prodi: "Teknik Informatika (S1)",
    fakultas: "Ilmu Komputer",
    semesterAktif: "Ganjil 2026/2027",
    cicilan: [
      { id: "SPP-099-01", deskripsi: "Registrasi & Her-Registrasi Semester", semester: "Ganjil 2026/2027", nominal: 500000, status: "Lunas" },
      { id: "SPP-099-02", deskripsi: "UKT / SPP Cicilan ke-1", semester: "Ganjil 2026/2027", nominal: 1300000, status: "Lunas" },
      { id: "SPP-099-03", deskripsi: "UKT / SPP Cicilan ke-2", semester: "Ganjil 2026/2027", nominal: 1300000, status: "Lunas" },
      { id: "SPP-099-04", deskripsi: "UKT / SPP Cicilan ke-3", semester: "Ganjil 2026/2027", nominal: 1300000, status: "Belum Lunas" },
      { id: "SPP-099-05", deskripsi: "Biaya Praktikum Jaringan Komputer", semester: "Ganjil 2026/2027", nominal: 400000, status: "Belum Lunas" },
      { id: "SPP-099-06", deskripsi: "UKT / SPP Cicilan ke-4", semester: "Ganjil 2026/2027", nominal: 1300000, status: "Belum Lunas" },
      { id: "SPP-099-07", deskripsi: "Biaya Kegiatan Kemahasiswaan", semester: "Ganjil 2026/2027", nominal: 150000, status: "Belum Lunas" },
      { id: "SPP-099-08", deskripsi: "UKT / SPP Cicilan ke-5 (UAS)", semester: "Ganjil 2026/2027", nominal: 1300000, status: "Belum Lunas" }
    ]
  }
};

const PROVIDERS = [
  {
    id: "telkomsel",
    name: "Telkomsel",
    color: "#E60012",
    short: "TSEL",
    prefixes: ["0811", "0812", "0813", "0821", "0822", "0823", "0851", "0852", "0853"]
  },
  {
    id: "xl",
    name: "XL Axiata",
    color: "#0056A3",
    short: "XL",
    prefixes: ["0817", "0818", "0819", "0859", "0877", "0878"]
  },
  {
    id: "indosat",
    name: "Indosat",
    color: "#F59E0B",
    short: "ISAT",
    prefixes: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"]
  },
  {
    id: "tri",
    name: "Tri (3)",
    color: "#111827",
    short: "3",
    prefixes: ["0895", "0896", "0897", "0898", "0899"]
  },
  {
    id: "smartfren",
    name: "Smartfren",
    color: "#DB2777",
    short: "SF",
    prefixes: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"]
  },
  {
    id: "axis",
    name: "Axis",
    color: "#7C3AED",
    short: "AXIS",
    prefixes: ["0831", "0832", "0833", "0838"]
  }
];

const PULSA_PRODUCTS = [
  { id: "P10", label: "Pulsa Rp10.000", nominal: 10000, harga: 11500, desc: "Masa aktif +15 hari" },
  { id: "P25", label: "Pulsa Rp25.000", nominal: 25000, harga: 26500, desc: "Masa aktif +30 hari" },
  { id: "P50", label: "Pulsa Rp50.000", nominal: 50000, harga: 51000, desc: "Masa aktif +45 hari" },
  { id: "P100", label: "Pulsa Rp100.000", nominal: 100000, harga: 100500, desc: "Masa aktif +60 hari" },
  { id: "P200", label: "Pulsa Rp200.000", nominal: 200000, harga: 199500, desc: "Masa aktif +90 hari" }
];

const DATA_PACKAGES = [
  { id: "D5", label: "Combo 5 GB", nominal: 35000, harga: 35000, desc: "24 Jam • 30 Hari + 30 Menit Nelpon" },
  { id: "D15", label: "Super Data 15 GB", nominal: 68000, harga: 68000, desc: "24 Jam • 30 Hari • All Network" },
  { id: "D30", label: "MaxStream 30 GB", nominal: 105000, harga: 105000, desc: "24 Jam • 30 Hari + Bonus Streaming" },
  { id: "D50", label: "Ultra 50 GB", nominal: 145000, harga: 145000, desc: "24 Jam • 30 Hari • Bebas Roaming" },
  { id: "D100", label: "Unlimited Pro 100 GB", nominal: 210000, harga: 210000, desc: "24 Jam • 30 Hari • Prioritas 5G" }
];

const INITIAL_TRANSACTIONS = [
  {
    id: "BYK-20261205-001",
    tanggal: "2026-12-05T10:15:00",
    jenis: "SPP",
    layanan: "UKT / SPP Cicilan ke-2 (231011403077)",
    nominal: 1250000,
    metode: "Virtual Account BCA",
    status: "Berhasil",
    detail: { nama: "Andi Pratama", info: "Semester Ganjil 2026/2027" }
  },
  {
    id: "BYK-20261210-002",
    tanggal: "2026-12-10T14:32:00",
    jenis: "PLN",
    layanan: "PLN Pascabayar - PLN10004",
    nominal: 320000,
    metode: "QRIS",
    status: "Berhasil",
    detail: { nama: "Dewi Lestari", info: "Periode November 2026" }
  },
  {
    id: "BYK-20261214-003",
    tanggal: "2026-12-14T19:08:00",
    jenis: "Pulsa",
    layanan: "Telkomsel Pulsa Rp50.000 (081234567890)",
    nominal: 51000,
    metode: "QRIS",
    status: "Berhasil",
    detail: { nama: "081234567890", info: "Telkomsel • Masa aktif +45 hari" }
  }
];
