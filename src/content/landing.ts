// Teks landing kursus DIY, mengikut docs/landing-copy-2026-12.md (14 Dis 2026).
// Blok approved:false = teks [ISI: …] dalam dokumen copy. TERSEMBUNYI sepenuhnya (bukan placeholder), tidak dipaparkan walaupun dalam pratonton.
// Token {kurungan} diisi dari DB/config semasa render (lihat src/app/page.tsx). Baris dengan token tiada nilai dibuang.
// Dilarang: janji gaji/kerja, "layak" sebagai dakwaan, bonus/kuota rekaan (lihat scripts/test-landing-content.mjs). Sapaan "anda".
export type Block<T> = { approved: boolean; value: T };

// Had keseluruhan halaman: maksimum 3 video (testimoni + sampel + demo). Jika tambah, kurangkan yang lain.
export const LANDING_MAX_VIDEO = 3;

export const LANDING = {
  hero: {
    image: { src: "/landing/hero-kelas.webp", alt: "Suasana kelas latihan elektrik AHZ", width: 1080, height: 598 },
    h1: "Nak Pandai Elektrik? Jom Belajar Bersama Kami.",
    sub: "Kursus Lengkap Pendawaian & Penyelenggaraan Elektrik 1 Fasa. Tiada asas elektrik? Tiada masalah. Kami mulakan dari asas.",
    checks: [
      "2 hari kelas LIVE Google Meet bersama Jurulatih dan Pembimbing AHZ Teknik, dengan sesi soal jawab terus",
      "{bulan_akses} bulan akses laman pembelajaran, belajar mengikut masa anda",
      "{video} video dan e-book {bab} bab",
      "Latihan teori dan praktikal",
      "Bimbingan tutor bertauliah",
      "Penilaian dan sijil kursus AHZ",
    ],
    statStrip: ["{video} video", "{bab} bab e-book", "2 hari live", "{bulan_akses} bulan akses", "Sijil AHZ"],
    priceLine: "{harga} untuk seluruh program. Bayar sekali sahaja.",
    disclaimer: "Kursus ini untuk pembelajaran. Ia bukan lesen atau sijil kompetensi pendawaian.",
  },
  liveCard: {
    title: "Bertanya terus kepada Jurulatih dan Pembimbing AHZ Teknik",
    subtitle: "2 hari kelas LIVE melalui Google Meet",
    text: "Selepas anda mula belajar sendiri, sertai 2 hari kelas live bersama Jurulatih dan Pembimbing AHZ Teknik. Inilah ruang untuk bertanya apa sahaja yang anda belum faham, terus kepada mereka yang berpengalaman dalam bidang elektrik.",
    points: [
      "Soal jawab terus dengan Jurulatih dan Pembimbing AHZ Teknik",
      "Dari rumah anda, melalui Google Meet",
      "Sesi live tidak direkod, jadi hadirlah untuk dapat manfaat penuh",
    ],
    note: "Selepas bayar, sertai kumpulan WhatsApp pelajar. Jurulatih dan Pembimbing AHZ Teknik akan maklumkan tarikh dan langkah seterusnya di situ. Setiap pelajar diberi peluang menyertai sesi live.",
    sesiSeterusnya: "Sesi seterusnya: {tarikh}", // hanya jika tarikh sebenar wujud di /admin/kursus
    syaratLayak: { approved: false, value: "Syarat layak live: [ISI: syarat tontonan untuk layak live, jika ada. Mesti ditulis sebelum pembeli bayar.]" } as Block<string>,
  },
  bukti: {
    title: "Belajar daripada orang yang berpengalaman",
    saiful: {
      approved: true,
      value: {
        nama: "Mohd Saiful Akmal bin A. Karim",
        teks: "Lebih 25 tahun dalam bidang elektrik. Saiful mengajar sendiri kursus ini bersama fasilitator bertauliah AHZ.",
        chips: ["25+ tahun pengalaman", "Pengarah sejak 2000", "Projek M&E"],
        photo: "/landing/saiful.webp" as string,
      },
    } as Block<{ nama: string; teks: string; chips: string[]; photo: string }>,
    // Video testimoni: ID dari Bos. Copy mensyaratkan kebenaran bertulis peserta dalam video (belum disahkan dalam repo).
    testimoniVideo: { approved: true, value: { judul: "Apa kata peserta terdahulu", label: "Peserta kelas langsung kami", youtubeId: "TghnCPOIkz4" } } as Block<{ judul: string; label: string; youtubeId: string }>,
    petikanLabel: "Peserta kelas langsung Asas Elektrik, 31 Mac dan 1 April 2026",
    // Petikan asal peserta kelas langsung, dengan kebenaran mereka. JANGAN tambah petikan yang menyebut peserta boleh/mampu/yakin membuat kerja pendawaian (peraturan 10).
    petikan: [
      { quote: "Kursus asas elektrik, walaupun online, memang boleh bagi kefahaman yang sangat jelas.", name: "Kornain Othman" },
      { quote: "Saya dapat memahami setiap item yang digunakan dalam pendawaian elektrik single phase di rumah. Jadi tempat rujukan, sebab selama ini saya hanya menggunakan YouTube dan Google sahaja.", name: "Muhammad Nazmi bin Muhammad Fauzi" },
      { quote: "Terima kasih cikgu kerana memberi penerangan yang ringkas dan padat.", name: "Lanun Darat" },
    ],
  },
  untukSiapa: {
    sesuai: {
      title: "Sesuai untuk anda jika...",
      items: [
        "Anda tiada asas elektrik dan mahu mula dari awal",
        "Anda pemilik rumah yang mahu faham sistem elektrik di rumah sendiri",
        "Anda mahu berbincang dengan tukang elektrik dengan lebih yakin",
        "Anda mahu belajar mengikut jadual sendiri sambil bekerja",
      ],
      isi: { approved: false, value: "[ISI: tambahan daripada Saiful, jika ada]" } as Block<string>,
    },
    bukan: {
      title: "Kursus ini bukan untuk anda jika...",
      items: [
        "Anda mahu mendapatkan lesen atau kelayakan pendawai berdaftar daripada kursus ini",
        "Anda mahu menjalankan kerja pendawaian untuk orang lain atau untuk dijual",
      ],
    },
    boleh: {
      approved: false,
      value: {
        title: "Apa yang boleh dan tidak boleh dibuat selepas kursus",
        items: ["Selepas kursus anda boleh: [ISI: Saiful senaraikan kerja asas yang sesuai untuk DIY]", "Kerja yang mesti dibuat oleh pendawai berdaftar: [ISI: Saiful senaraikan mengikut peraturan Suruhanjaya Tenaga]"],
      },
    } as Block<{ title: string; items: string[] }>,
    nota: "Sijil AHZ ialah sijil penyertaan atau pencapaian kursus. Ia bukan lesen dan bukan sijil kompetensi.",
  },
  langkah: {
    title: "Bagaimana kursus ini berjalan",
    steps: [
      { n: 1, title: "Daftar dan bayar", text: "Cipta akaun dan bayar {harga} untuk seluruh program. Anda terus mendapat akses {bulan_akses} bulan. Bayar melalui FPX, kad atau e-wallet." },
      { n: 2, title: "Sertai kumpulan WhatsApp pelajar (wajib) dan mula belajar", text: "Jurulatih dan Pembimbing AHZ Teknik akan maklumkan langkah seterusnya di sana. Sementara menunggu, tonton video dan baca e-book mengikut masa anda." },
      { n: 3, title: "Sertai kelas live 2 hari", text: "Bertanya terus kepada Jurulatih dan Pembimbing AHZ Teknik melalui Google Meet. Sesi live diadakan selepas 3 hari dari tarikh pendaftaran, mengikut jadual yang diumumkan dalam kumpulan." },
      { n: 4, title: "Dinilai dan terima sijil", text: "Ujian akhir dibuka apabila anda menonton sekurang-kurangnya 90% setiap video. Tugasan anda disemak dalam {hari_semakan} hari bekerja. Jika lulus, anda terima sijil kursus AHZ dengan kod QR semakan." },
    ],
    nota: "Bagi trek praktikal, anda tidak boleh memasukkan bekalan elektrik sehingga AHZ memberi kebenaran.",
  },
  video: {
    approved: true,
    title: "Tengok sendiri sebelum anda daftar",
    // Sampel: bukan salah satu 30 video unlisted (disahkan dalam DB produksi). Demo: video pertama daripada senarai main (2 video).
    // Video kedua demo tidak dipaparkan kerana had 3 video; dipautkan melalui playlistUrl.
    items: [
      { judul: "Cuba satu pelajaran percuma", teks: "Tonton satu pelajaran sebenar daripada kursus ini dan nilai sendiri cara Jurulatih dan Pembimbing AHZ Teknik mengajar.", youtubeId: "7fzT1okkphk" },
      { judul: "Hasil kerja pelajar terdahulu", label: "Demo pelajar kursus terdahulu", youtubeId: "gbUt0Y2_XwU" },
    ],
    playlistUrl: "https://www.youtube.com/playlist?list=PLV6eS7vlPetQ",
    playlistLabel: "Lihat semua demo pelajar",
  },
  dipelajari: {
    title: "Apa yang anda akan pelajari",
    items: [
      "Asas elektrik 1 fasa dan cara bekalan sampai ke rumah anda",
      "Meter dan papan agihan (DB) 1 fasa: fungsi dan susunannya",
      "Peralatan, langkah keselamatan, jenis kabel dan alat tambah",
      "Cara guna clamp meter digital",
      "Mengesan kabel yang tiada tanda, dan melukis skematik serta pelan pendawaian rumah",
      "Pengenalan papan agihan 3 fasa dan cara membuat papan latihan",
    ],
    isi: { approved: false, value: "[ISI: satu baris tentang penyelenggaraan. Saiful tambah.]" } as Block<string>,
  },
  dapat: {
    title: "Apa yang anda dapat",
    items: [
      "30 video pelajaran dan e-book 19 bab (nota PDF)",
      "2 hari kelas live bersama Jurulatih dan Pembimbing AHZ Teknik dengan sesi soal jawab",
      "Latihan teori dan praktikal",
      "Ujian akhir dalam talian ({soalan_ujian} soalan) dan semakan tugasan oleh fasilitator",
      "Sijil kursus AHZ dengan kod QR semakan",
      "Akses {bulan_akses} bulan dengan bar kemajuan, dan bimbingan tutor melalui kumpulan WhatsApp",
    ],
  },
  faq: [
    { q: "Saya tiada asas elektrik. Boleh ikut?", a: ["Boleh. Kursus ini bermula dari asas, dan anda boleh bertanya terus kepada Jurulatih dan Pembimbing AHZ Teknik dalam sesi live."] },
    {
      q: "Bila kelas live diadakan, dan adakah ia direkod?",
      a: ["Kelas live 2 hari diadakan selepas 3 hari dari tarikh pendaftaran anda, mengikut jadual yang diumumkan dalam kumpulan WhatsApp pelajar. Sesi live tidak direkod. Jurulatih dan Pembimbing AHZ Teknik memastikan setiap pelajar berpeluang menyertainya."],
      isi: { approved: false, value: "[ISI: syarat tontonan untuk layak live, jika ada]" } as Block<string>,
    },
    { q: "Kenapa saya mesti sertai kumpulan WhatsApp?", a: ["Di situlah Jurulatih dan Pembimbing AHZ Teknik maklumkan jadual, pautan Google Meet dan langkah seterusnya. Nombor telefon ahli kumpulan boleh dilihat oleh ahli lain."] },
    { q: "Adakah kursus ini memberi lesen?", a: ["Tidak. Sijil AHZ ialah sijil penyertaan atau pencapaian kursus. Ia bukan lesen dan bukan sijil kompetensi. Kerja yang mesti dibuat oleh pendawai berdaftar tidak boleh dibuat atas dasar kursus ini."] },
    { q: "Berapa lama akses saya, dan bagaimana ujian akhir?", a: ["Akses {bulan_akses} bulan. Ujian akhir ({soalan_ujian} soalan) dibuka selepas anda menonton sekurang-kurangnya 90% setiap video. Tugasan anda disemak dalam {hari_semakan} hari bekerja."] },
    {
      q: "Boleh dapat bayaran balik?",
      a: ["Boleh, dalam tempoh {hari_refund} hari selepas bayar dan sebelum anda menyertai kelas live. Selepas anda menyertai kelas live, tiada bayaran balik. Terma penuh ada dalam Terma & Syarat."],
      isi: { approved: false, value: "[ISI: potongan RM5 kos pemprosesan, hanya jika masih terpakai]" } as Block<string>,
    },
  ],
  ctaAkhir: {
    title: "Sedia untuk faham elektrik dengan betul?",
    text: "{harga} untuk seluruh program: video, e-book, 2 hari kelas live, ujian dan sijil AHZ.",
    note: "Bayaran balik dalam {hari_refund} hari selepas bayar dan sebelum menyertai kelas live.",
  },
  footer: {
    org: "Pandai Elektrik ialah program latihan AHZ Teknik.",
    orgIsi: { approved: false, value: "[ISI: satu ayat tentang hubungan dengan AHZ Training Centre, Saiful tetapkan]" } as Block<string>,
    emelIsi: { approved: false, value: "[ISI: alamat emel]" } as Block<string>,
  },
} as const;
