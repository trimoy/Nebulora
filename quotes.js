// Batch 1 (q001–q020 contoh aktif — salin seluruh 100 entri dari dokumen Drive quotes_batch_1_100_nebulora ke array ini)
const quotes = [
  { id: "q001", text: "Semesta itu begitu luas dan mengagumkan, dan untuk pertama kalinya kita sedang menjadi bagian darinya.", author: "Carl Sagan", category: "Kosmik & Sains", styleId: 1, accentKeyword: "mengagumkan" },
  { id: "q002", text: "Jika engkau ingin membuat pai apel dari nol, engkau harus terlebih dahulu menciptakan alam semesta.", author: "Carl Sagan", category: "Kosmik & Sains", styleId: 2, accentKeyword: "alam semesta" },
  { id: "q003", text: "Kebenaran mungkin membingungkan dan tak selaras dengan harapan kita. Namun, kesukaan kita tidak pernah menentukan apa yang benar.", author: "Carl Sagan", category: "Kosmik & Sains", styleId: 3, accentKeyword: "Kebenaran" },
  { id: "q006", text: "Prinsip pertama adalah jangan pernah menipu dirimu sendiri. Sebab, dirimu sendirilah orang yang paling mudah kau tipu.", author: "Richard Feynman", category: "Kosmik & Sains", styleId: 6, accentKeyword: "menipu dirimu" },
  { id: "q013", text: "Misteri abadi dari dunia ini adalah kenyataan bahwa ia dapat dipahami.", author: "Albert Einstein", category: "Kosmik & Sains", styleId: 12, accentKeyword: "Misteri abadi" },
  { id: "q014", text: "Cukuplah bila kita berupaya memahami sedikit saja dari misteri semesta setiap hari. Jangan pernah kehilangan rasa ingin tahu yang suci.", author: "Albert Einstein", category: "Kosmik & Sains", styleId: 13, accentKeyword: "ingin tahu" },
  { id: "q019", text: "Aku ingin mencintaimu dengan sederhana; dengan kata yang tak sempat diucapkan kayu kepada api yang menjadikannya abu.", author: "Sapardi Djoko Damono", category: "Puitis & Sastra", styleId: 16, accentKeyword: "sederhana" },
  { id: "q020", text: "Tak ada yang lebih tabah dari hujan bulan Juni. Dirahasiakannya rintik rindunya kepada pohon berbunga itu.", author: "Sapardi Djoko Damono", category: "Puitis & Sastra", styleId: 17, accentKeyword: "lebih tabah" },
  { id: "q021", text: "Yang fana adalah waktu. Kita abadi: memungut detik demi detik, merangkainya seperti bunga.", author: "Sapardi Djoko Damono", category: "Puitis & Sastra", styleId: 18, accentKeyword: "Kita abadi" },
  { id: "q036", text: "Semesta adalah perubahan; hidup kita adalah apa yang dibentuk oleh pikiran kita sendiri.", author: "Marcus Aurelius", category: "Filsafat & Stoikisme", styleId: 31, accentKeyword: "perubahan" },
  { id: "q037", text: "Jiwamu akan selalu mengambil warna dari pikiran-pikiran yang kau pelihara.", author: "Marcus Aurelius", category: "Filsafat & Stoikisme", styleId: 32, accentKeyword: "warna" },
  { id: "q038", text: "Tiada tempat pelarian yang lebih damai daripada jiwamu sendiri. Masuklah ke dalam dirimu.", author: "Marcus Aurelius", category: "Filsafat & Stoikisme", styleId: 33, accentKeyword: "jiwamu sendiri" },
  { id: "q054", text: "Bermimpilah setinggi langit. Jika engkau jatuh, engkau akan jatuh di antara bintang-bintang.", author: "Soekarno", category: "Keberanian & Motivasi", styleId: 46, accentKeyword: "bintang-bintang" },
  { id: "q058", text: "Kurang cerdas dapat diperbaiki dengan belajar, kurang cakap dapat dihilangkan dengan pengalaman.", author: "Mohammad Hatta", category: "Keberanian & Motivasi", styleId: 50, accentKeyword: "belajar" },
  { id: "q059", text: "Keberhasilan bukanlah milik orang yang pintar. Keberhasilan adalah kepunyaan mereka yang senantiasa berusaha.", author: "B.J. Habibie", category: "Keberanian & Motivasi", styleId: 51, accentKeyword: "senantiasa berusaha" },
  { id: "q060", text: "Kegagalan hanya terjadi bila kita menyerah.", author: "B.J. Habibie", category: "Keberanian & Motivasi", styleId: 97, accentKeyword: "menyerah" },
  { id: "q071", text: "Jalan paling jernih menuju semesta terbentang melalui belantara hutan.", author: "John Muir", category: "Alam & Ketenangan", styleId: 61, accentKeyword: "belantara hutan" },
  { id: "q085", text: "Apa yang kau tangkap dari suara hujan, dari daun-daun bugenvil yang teratur mengetuk jendela?", author: "Sapardi Djoko Damono", category: "Alam & Ketenangan", styleId: 75, accentKeyword: "suara hujan" },
  { id: "q091", text: "Dengan ilmu kita menuju kemuliaan.", author: "Ki Hadjar Dewantara", category: "Sejarah & Tokoh Dunia", styleId: 99, accentKeyword: "kemuliaan" },
  { id: "q099", text: "Kalau bukan anak bangsa ini yang membangun bangsanya, siapa lagi?", author: "B.J. Habibie", category: "Sejarah & Tokoh Dunia", styleId: 100, accentKeyword: "anak bangsa" }
];

export default quotes;
