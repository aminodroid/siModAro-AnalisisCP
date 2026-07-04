import { CPElement, TPItem } from "../types";

export interface SubjectCPData {
  mapel: string;
  fase: string;
  kelas: string;
  elemenList: CPElement[];
  defaultTPList: TPItem[];
}

export const MASTER_CP_DATABASE: Record<string, SubjectCPData> = {
  "kimia_f_xi": {
    mapel: "Kimia",
    fase: "F",
    kelas: "XI",
    elemenList: [
      {
        id: "kim_f_xi_el1",
        namaElemen: "Pemahaman Kimia",
        deskripsiCP: "Peserta didik memiliki kemampuan memahami konsep stoikiometri dalam perhitungan kimia, termokimia, laju reaksi, kesetimbangan kimia, serta sifat larutan asam-basa dan sifat koligatif larutan."
      },
      {
        id: "kim_f_xi_el2",
        namaElemen: "Keterampilan Proses",
        deskripsiCP: "Peserta didik mampu mengamati, mempertanyakan dan memprediksi, merencanakan dan melakukan penyelidikan, memproses, menganalisis data dan informasi, mengevaluasi dan merefleksi, serta mengomunikasikan hasil penyelidikan kimia secara saintifik."
      }
    ],
    defaultTPList: [
      {
        id: "tp_kim_1",
        elemenId: "kim_f_xi_el1",
        tpText: "Menganalisis konsep stoikiometri, hukum-hukum dasar kimia, dan perhitungan mol untuk menyelesaikan masalah perhitungan kimia secara sistematis.",
        lingkupMateri: "Stoikiometri & Perhitungan Mol",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa diawali dengan memahami konsep mol, kemudian menganalisis hukum-hukum dasar kimia, hingga mampu menghitung massa, volume, dan jumlah partikel zat dalam reaksi kimia."
      },
      {
        id: "tp_kim_2",
        elemenId: "kim_f_xi_el1",
        tpText: "Menjelaskan konsep termokimia, perbedaan sistem dan lingkungan, serta menghitung perubahan entalpi (ΔH) reaksi melalui kalorimetri dan hukum Hess.",
        lingkupMateri: "Termokimia & Entalpi Reaksi",
        alokasiWaktu: 16,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa mempelajari konsep energi dan kalor, membedakan reaksi eksoterm dan endoterm, serta melakukan perhitungan ΔH berdasarkan data percobaan maupun hukum Hess."
      },
      {
        id: "tp_kim_3",
        elemenId: "kim_f_xi_el1",
        tpText: "Menganalisis faktor-faktor yang mempengaruhi laju reaksi berdasarkan teori tumbukan dan merancang percobaan laju reaksi sederhana.",
        lingkupMateri: "Laju Reaksi & Teori Tumbukan",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Extended Abstract",
        atpText: "Siswa menganalisis pengaruh suhu, konsentrasi, luas permukaan, dan katalis terhadap kecepatan reaksi berdasarkan model visual tumbukan partikel."
      },
      {
        id: "tp_kim_4",
        elemenId: "kim_f_xi_el1",
        tpText: "Menjelaskan konsep kesetimbangan kimia, menentukan konstanta kesetimbangan (Kc dan Kp), serta memprediksi arah pergeseran kesetimbangan menggunakan asas Le Chatelier.",
        lingkupMateri: "Kesetimbangan Kimia",
        alokasiWaktu: 16,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa mengidentifikasi ciri kesetimbangan dinamis, menghitung tetapan kesetimbangan, dan menerapkan asas pergeseran kesetimbangan pada proses industri."
      },
      {
        id: "tp_kim_5",
        elemenId: "kim_f_xi_el1",
        tpText: "Mengidentifikasi sifat asam dan basa berdasarkan teori Arrhenius, Bronsted-Lowry, dan Lewis, serta menghitung nilai pH larutan asam-basa kuat dan lemah.",
        lingkupMateri: "Larutan Asam Basa & pH",
        alokasiWaktu: 16,
        semester: "Genap",
        tingkatSOLO: "Multistructural",
        atpText: "Siswa mengenali karakteristik asam basa melalui berbagai teori, melakukan uji indikator, dan melakukan kalkulasi konsentrasi ion H+ dan OH-."
      },
      {
        id: "tp_kim_6",
        elemenId: "kim_f_xi_el1",
        tpText: "Menganalisis reaksi hidrolisis garam dan menghitung pH larutan garam terhidrolisis serta memprediksi sifat keasaman garam tersebut.",
        lingkupMateri: "Hidrolisis Garam",
        alokasiWaktu: 12,
        semester: "Genap",
        tingkatSOLO: "Relational",
        atpText: "Siswa menghubungkan kekuatan asam basa pembentuk garam dengan sifat hidrolisisnya, lalu menghitung pH larutan garam."
      },
      {
        id: "tp_kim_7",
        elemenId: "kim_f_xi_el1",
        tpText: "Menjelaskan prinsip kerja larutan penyangga (buffer) di dalam tubuh makhluk hidup dan menghitung kapasitas serta pH larutan penyangga.",
        lingkupMateri: "Larutan Penyangga (Buffer)",
        alokasiWaktu: 12,
        semester: "Genap",
        tingkatSOLO: "Extended Abstract",
        atpText: "Siswa mengevaluasi peran penting sistem buffer karbonat dan fosfat dalam mempertahankan pH darah manusia melalui pemodelan sistem larutan."
      },
      {
        id: "tp_kim_8",
        elemenId: "kim_f_xi_el2",
        tpText: "Merancang, melakukan, dan melaporkan penyelidikan ilmiah tentang titrasi asam-basa untuk menentukan kadar zat aktif dalam produk rumah tangga.",
        lingkupMateri: "Keterampilan Proses Titrasi",
        alokasiWaktu: 8,
        semester: "Genap",
        tingkatSOLO: "Extended Abstract",
        atpText: "Siswa mengintegrasikan pemahaman asam-basa ke dalam eksperimen titrasi nyata, menganalisis data volumetri, dan menulis laporan ilmiah orisinal."
      }
    ]
  },
  "biologi_f_xi": {
    mapel: "Biologi",
    fase: "F",
    kelas: "XI",
    elemenList: [
      {
        id: "bio_f_xi_el1",
        namaElemen: "Pemahaman Biologi",
        deskripsiCP: "Peserta didik memahami struktur sel dan bioproses yang terjadi di dalam sel; keterkaitan struktur organ dan fungsinya pada sistem organ tubuh manusia meliputi sistem gerak, sirkulasi, pencernaan, respirasi, ekskresi, koordinasi, dan reproduksi."
      },
      {
        id: "bio_f_xi_el2",
        namaElemen: "Keterampilan Proses",
        deskripsiCP: "Peserta didik mampu mengamati, merencanakan, melakukan eksperimen, menganalisis data biologis secara kritis, dan mengomunikasikan penemuan ilmiah mengenai bioproses seluler dan fisiologi tubuh."
      }
    ],
    defaultTPList: [
      {
        id: "tp_bio_1",
        elemenId: "bio_f_xi_el1",
        tpText: "Menganalisis komponen kimiawi sel, struktur mikroskopis organel sel, dan membedakan struktur sel hewan dengan sel tumbuhan.",
        lingkupMateri: "Struktur dan Organel Sel",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Multistructural",
        atpText: "Siswa mengidentifikasi struktur sel melalui pengamatan mikrograf, lalu mengklasifikasikan perbedaan struktural sel tumbuhan dan hewan."
      },
      {
        id: "tp_bio_2",
        elemenId: "bio_f_xi_el1",
        tpText: "Menjelaskan mekanisme transpor membran (difusi, osmosis, transpor aktif, endositosis, eksositosis) berdasarkan analisis data eksperimen.",
        lingkupMateri: "Bioproses Transpor Membran",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa melakukan percobaan osmosis pada kentang, mengukur perubahan massa, dan mengaitkan pergerakan molekul air melintasi membran selektif."
      },
      {
        id: "tp_bio_3",
        elemenId: "bio_f_xi_el1",
        tpText: "Menganalisis keterkaitan antara struktur sel penyusun jaringan tumbuhan dengan fungsinya dalam menunjang pertumbuhan organ tumbuhan.",
        lingkupMateri: "Jaringan dan Organ Tumbuhan",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa menganalisis jaringan meristem, epidermis, parenkim, kolenkim, sklerenkim, dan jaringan pengangkut (xilem-floem) pada tanaman monokotil dan dikotil."
      },
      {
        id: "tp_bio_4",
        elemenId: "bio_f_xi_el1",
        tpText: "Menganalisis gangguan dan kelainan pada sistem gerak manusia serta mengevaluasi teknologi alternatif untuk mengatasi kelainan tulang dan sendi.",
        lingkupMateri: "Sistem Gerak Manusia",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Extended Abstract",
        atpText: "Siswa mengkaji kasus osteoporosis, fraktur, atau artritis, lalu berdiskusi kritis memformulasikan solusi berbasis teknologi prostetik atau terapi sel punca."
      },
      {
        id: "tp_bio_5",
        elemenId: "bio_f_xi_el1",
        tpText: "Menganalisis mekanisme peredaran darah manusia, komponen-komponen penyusun darah, dan faktor-faktor yang mempengaruhi tekanan darah.",
        lingkupMateri: "Sistem Sirkulasi Darah",
        alokasiWaktu: 16,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa membedakan darah kaya oksigen dan karbon dioksida, merunut siklus sirkulasi sistemik dan pulmonal, serta mengukur denyut nadi."
      },
      {
        id: "tp_bio_6",
        elemenId: "bio_f_xi_el1",
        tpText: "Menghubungkan struktur organ pencernaan makanan dengan proses pencernaan mekanik dan kimiawi, serta menghitung kebutuhan kalori harian ideal.",
        lingkupMateri: "Sistem Pencernaan & Nutrisi",
        alokasiWaktu: 16,
        semester: "Genap",
        tingkatSOLO: "Relational",
        atpText: "Siswa mengidentifikasi peran enzim pencernaan, menganalisis penyerapan nutrisi di usus halus, dan mendesain menu makanan seimbang berdasarkan BMR."
      },
      {
        id: "tp_bio_7",
        elemenId: "bio_f_xi_el1",
        tpText: "Menganalisis mekanisme pertukaran gas O2 dan CO2 di alveolus serta mengevaluasi pengaruh kebiasaan merokok terhadap kapasitas vital paru-paru.",
        lingkupMateri: "Sistem Pernapasan (Respirasi)",
        alokasiWaktu: 12,
        semester: "Genap",
        tingkatSOLO: "Extended Abstract",
        atpText: "Siswa mengukur volume udara pernapasan, menganalisis bahaya tar dan nikotin, serta menyusun kampanye anti-rokok berbasis bukti klinis."
      },
      {
        id: "tp_bio_8",
        elemenId: "bio_f_xi_el2",
        tpText: "Merancang penyelidikan mandiri mengenai pengaruh intensitas cahaya terhadap laju fotosintesis tumbuhan air Hydrilla verticillata.",
        lingkupMateri: "Keterampilan Proses Fotosintesis",
        alokasiWaktu: 10,
        semester: "Genap",
        tingkatSOLO: "Extended Abstract",
        atpText: "Siswa memformulasikan hipotesis variabel bebas, mengukur jumlah gelembung udara oksigen, dan menyajikan analisis data grafik dalam bentuk poster ilmiah."
      }
    ]
  },
  "fisika_f_xi": {
    mapel: "Fisika",
    fase: "F",
    kelas: "XI",
    elemenList: [
      {
        id: "fis_f_xi_el1",
        namaElemen: "Pemahaman Fisika",
        deskripsiCP: "Peserta didik mampu menerapkan konsep vektor, kinematika gerak satu dimensi dan dua dimensi (gerak lurus, gerak parabola, gerak melingkar), hukum gerak Newton, konsep usaha dan energi, momentum dan impuls, serta mekanika benda tegar."
      },
      {
        id: "fis_f_xi_el2",
        namaElemen: "Keterampilan Proses",
        deskripsiCP: "Peserta didik mampu melakukan pengukuran fisis secara presisi, merencanakan eksperimen kinematika/dinamika, mengumpulkan data menggunakan alat ukur fisis, melakukan analisis ketidakpastian, dan mengomunikasikan hukum-hukum fisika secara kuantitatif."
      }
    ],
    defaultTPList: [
      {
        id: "tp_fis_1",
        elemenId: "fis_f_xi_el1",
        tpText: "Menerapkan prinsip penjumlahan dan pengurangan vektor secara analitis (uraian komponen x-y) dan grafis untuk menyelesaikan kasus perpindahan fisis.",
        lingkupMateri: "Vektor & Komponen Gaya",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Multistructural",
        atpText: "Siswa menggambar vektor pada koordinat kartesius, memecah vektor menjadi komponen trigonometri (sin-cos), dan menghitung resultan gaya secara matematis."
      },
      {
        id: "tp_fis_2",
        elemenId: "fis_f_xi_el1",
        tpText: "Menganalisis besaran-besaran fisis pada Gerak Lurus Beraturan (GLB) dan Gerak Lurus Berubah Beraturan (GLBB) melalui interpretasi grafik posisi-waktu dan kecepatan-waktu.",
        lingkupMateri: "Kinematika Gerak Lurus",
        alokasiWaktu: 16,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa mengamati mobil mainan, memplot grafik jarak vs waktu, menentukan nilai percepatan konstan, dan memprediksi waktu bertemu dua benda."
      },
      {
        id: "tp_fis_3",
        elemenId: "fis_f_xi_el1",
        tpText: "Memformulasikan persamaan fisis Gerak Parabola untuk memprediksi tinggi maksimum, jangkauan terjauh, dan waktu melayang benda di udara.",
        lingkupMateri: "Gerak Parabola (Dua Dimensi)",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa memisahkan tinjauan gerak mendatar (GLB) dan gerak tegak (GLBB) pada objek proyektil, lalu memecahkan studi kasus peluncuran bola."
      },
      {
        id: "tp_fis_4",
        elemenId: "fis_f_xi_el1",
        tpText: "Menganalisis hubungan antara gaya (F), massa (m), dan percepatan (a) pada Hukum Newton I, II, dan III serta menerapkannya pada dinamika benda di bidang miring.",
        lingkupMateri: "Hukum Newton tentang Gerak",
        alokasiWaktu: 16,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa mengidentifikasi gaya berat, gaya normal, dan gaya gesek pada benda diam atau bergerak di atas permukaan kasar, lalu merumuskan persamaan gerak benda."
      },
      {
        id: "tp_fis_5",
        elemenId: "fis_f_xi_el1",
        tpText: "Mengevaluasi konsep usaha, energi kinetik, energi potensial gravitasi, dan menerapkan Hukum Kekekalan Energi Mekanik dalam memecahkan masalah dinamika sehari-hari.",
        lingkupMateri: "Usaha, Energi & Daya",
        alokasiWaktu: 16,
        semester: "Genap",
        tingkatSOLO: "Extended Abstract",
        atpText: "Siswa memodelkan perpindahan energi pada roller coaster, menganalisis disipasi energi akibat gesekan udara, dan mengukur efisiensi konversi daya mekanis."
      },
      {
        id: "tp_fis_6",
        elemenId: "fis_f_xi_el1",
        tpText: "Menjelaskan hubungan antara momentum, impuls, dan gaya benturan, serta menganalisis jenis-jenis tumbukan berdasarkan hukum kekekalan momentum.",
        lingkupMateri: "Momentum, Impuls & Tumbukan",
        alokasiWaktu: 12,
        semester: "Genap",
        tingkatSOLO: "Relational",
        atpText: "Siswa menghitung kecepatan akhir benda setelah bertumbukan lenting sempurna, lenting sebagian, atau tidak lenting sama sekali."
      },
      {
        id: "tp_fis_7",
        elemenId: "fis_f_xi_el1",
        tpText: "Menganalisis momen gaya (torsi), momen inersia, dan syarat keseimbangan benda tegar untuk menjelaskan prinsip kerja struktur jembatan sederhana.",
        lingkupMateri: "Rotasi & Keseimbangan Benda Tegar",
        alokasiWaktu: 16,
        semester: "Genap",
        tingkatSOLO: "Extended Abstract",
        atpText: "Siswa menghitung pusat massa sistem terdistribusi, menganalisis rotasi katrol silinder pejal, dan merancang maket jembatan seimbang statis."
      },
      {
        id: "tp_fis_8",
        elemenId: "fis_f_xi_el2",
        tpText: "Merancang dan melaksanakan percobaan mengukur percepatan gravitasi bumi (g) menggunakan ayunan bandul sederhana secara presisi dengan analisis ketidakpastian.",
        lingkupMateri: "Keterampilan Penyelidikan Bandul",
        alokasiWaktu: 10,
        semester: "Genap",
        tingkatSOLO: "Extended Abstract",
        atpText: "Siswa mengukur periode ayunan bandul dengan panjang tali bervariasi, menghitung nilai g rata-rata, dan melakukan estimasi galat ketidakpastian eksperimental."
      }
    ]
  },
  "matematika_f_xi": {
    mapel: "Matematika",
    fase: "F",
    kelas: "XI",
    elemenList: [
      {
        id: "mat_f_xi_el1",
        namaElemen: "Aljabar dan Fungsi",
        deskripsiCP: "Peserta didik dapat menyatakan fungsi komposisi dan fungsi invers, serta menggunakannya untuk memodelkan hubungan fisis atau ekonomi."
      },
      {
        id: "mat_f_xi_el2",
        namaElemen: "Geometri",
        deskripsiCP: "Peserta didik dapat menerapkan teorema tentang lingkaran meliputi garis singgung, tali busur, sudut pusat, dan sudut keliling lingkaran."
      }
    ],
    defaultTPList: [
      {
        id: "tp_mat_1",
        elemenId: "mat_f_xi_el1",
        tpText: "Menjelaskan konsep relasi dan fungsi, membedakan fungsi surjektif, injektif, dan bijektif secara matematis dan grafis.",
        lingkupMateri: "Relasi dan Fungsi",
        alokasiWaktu: 10,
        semester: "Ganjil",
        tingkatSOLO: "Multistructural",
        atpText: "Siswa mengulas definisi fungsi, melakukan uji garis vertikal, dan membedakan jenis pemetaan himpunan."
      },
      {
        id: "tp_mat_2",
        elemenId: "mat_f_xi_el1",
        tpText: "Merumuskan fungsi komposisi (f o g)(x) dan menganalisis syarat eksistensi penggabungan dua fungsi tersebut.",
        lingkupMateri: "Fungsi Komposisi",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa menggabungkan dua fungsi aljabar, menentukan daerah asal (domain) dan daerah hasil (range) hasil komposisi."
      },
      {
        id: "tp_mat_3",
        elemenId: "mat_f_xi_el1",
        tpText: "Menentukan fungsi invers f^-1(x) dari fungsi linear, rasional, dan kuadrat serta menyelidiki sifat grafis fungsi invers.",
        lingkupMateri: "Fungsi Invers",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa menukar variabel x dan y, membuktikan kebalikan fungsi, dan menganalisis pencerminan grafik terhadap garis y=x."
      },
      {
        id: "tp_mat_4",
        elemenId: "mat_f_xi_el2",
        tpText: "Mengidentifikasi unsur-unsur lingkaran (jari-jari, diameter, busur, tali busur, tembereng, apotema, juring) dan menghitung luas serta keliling juring lingkaran.",
        lingkupMateri: "Unsur-unsur Lingkaran",
        alokasiWaktu: 12,
        semester: "Genap",
        tingkatSOLO: "Multistructural",
        atpText: "Siswa membedakan daerah lingkaran, memformulasikan perbandingan proporsional sudut pusat untuk menentukan luas juring."
      },
      {
        id: "tp_mat_5",
        elemenId: "mat_f_xi_el2",
        tpText: "Membuktikan hubungan antara sudut pusat dan sudut keliling yang menghadap busur yang sama, serta menggunakannya dalam menyelesaikan soal geometri.",
        lingkupMateri: "Sudut Pusat dan Sudut Keliling",
        alokasiWaktu: 14,
        semester: "Genap",
        tingkatSOLO: "Relational",
        atpText: "Siswa membuktikan secara geometris sudut pusat bernilai dua kali sudut keliling, menganalisis sifat segiempat tali busur."
      }
    ]
  },
  "informatika_f_xi": {
    mapel: "Informatika",
    fase: "F",
    kelas: "XI",
    elemenList: [
      {
        id: "inf_f_xi_el1",
        namaElemen: "Berpikir Komputasional",
        deskripsiCP: "Peserta didik mampu menganalisis strategi algoritma pemecahan masalah seperti pencarian (searching), pengurutan (sorting), tumpukan (stack), antrean (queue), dan pemrograman dinamis."
      },
      {
        id: "inf_f_xi_el2",
        namaElemen: "Algoritma dan Pemrograman",
        deskripsiCP: "Peserta didik mampu menulis kode program modular, menerapkan struktur kontrol (percabangan, perulangan), struktur data array/list, dan membuat aplikasi sederhana berbasis visual atau teks."
      }
    ],
    defaultTPList: [
      {
        id: "tp_inf_1",
        elemenId: "inf_f_xi_el1",
        tpText: "Menerapkan algoritma pencarian (linear search dan binary search) pada kumpulan data terurut dan tidak terurut serta membandingkan kompleksitas waktunya.",
        lingkupMateri: "Algoritma Pencarian (Searching)",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa menyusun alur pencarian biner, menghitung jumlah perbandingan maksimum, dan mempraktikkannya dengan permainan tebak angka."
      },
      {
        id: "tp_inf_2",
        elemenId: "inf_f_xi_el1",
        tpText: "Menerapkan metode pengurutan data (bubble sort, insertion sort, selection sort, merge sort) serta memvisualisasikan pertukaran indeks datanya.",
        lingkupMateri: "Algoritma Pengurutan (Sorting)",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa mensimulasikan kartu angka acak yang diurutkan dengan berbagai metode, mencatat jumlah operasi swap."
      },
      {
        id: "tp_inf_3",
        elemenId: "inf_f_xi_el1",
        tpText: "Mengevaluasi representasi data bertumpuk (Stack - LIFO) dan mengantre (Queue - FIFO) dalam menyelesaikan pemrosesan antrean di dunia nyata.",
        lingkupMateri: "Struktur Data Stack dan Queue",
        alokasiWaktu: 10,
        semester: "Ganjil",
        tingkatSOLO: "Extended Abstract",
        atpText: "Siswa memodelkan sistem tumpukan piring atau antrean loket bank, mendesain alur push-pop dan enqueue-dequeue."
      },
      {
        id: "tp_inf_4",
        elemenId: "inf_f_xi_el2",
        tpText: "Merancang dan menulis kode program terstruktur menggunakan bahasa pemrograman (seperti Python atau C++) untuk mengimplementasikan algoritma matematika kompleks.",
        lingkupMateri: "Struktur Kontrol & Modular Programming",
        alokasiWaktu: 18,
        semester: "Genap",
        tingkatSOLO: "Extended Abstract",
        atpText: "Siswa membuat fungsi kustom, mengintegrasikan loop bersarang dan percabangan logis untuk menyelesaikan permasalahan deret Fibonacci atau bilangan prima."
      }
    ]
  }
};
