import { Metadata } from "next";
import Link from "next/link";
import HomeWheel from "@/components/HomeWheel";
import DocumentLangSync from "@/components/DocumentLangSync";
import {
  generateMetadata as genMeta,
  HOMEPAGE_HREFLANG,
  generateFAQSchema,
  generateWebApplicationSchema,
  generateHowToSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";
import { ID_PRESETS } from "@/lib/international-data";
import {
  IoSparklesOutline,
  IoShieldCheckmarkOutline,
  IoPhonePortraitOutline,
  IoShareSocialOutline,
  IoGlobeOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Roda Putar Online Gratis – Spin Nama dan Undian",
  description:
    "Putar roda putar dan rolet putar online gratis untuk spin nama, undian arisan, acak kelompok, dan keputusan cepat. Tanpa daftar, ringan di HP.",
  canonical: "/roda-putar",
  languages: HOMEPAGE_HREFLANG,
  locale: "id_ID",
});

const DEFAULT_ID_ENTRIES = ID_PRESETS[0].entries;

const FAQS = [
  {
    question: "Apa itu roda putar online dan rolet putar acak ini?",
    answer:
      "Roda putar (sering disebut juga rolet putar atau spin wheel) adalah alat pengacak visual gratis di browser untuk memilih nama pemenang undian, urutan arisan, pembagian kelompok, maupun pilihan sehari-hari tanpa perlu menginstal aplikasi.",
  },
  {
    question: "Apakah hasil spin nama di roda putar benar-benar adil?",
    answer:
      "Ya. Pengacak nama ini memakai Web Crypto API langsung di perangkat Anda. Bila seluruh pilihan memakai bobot standar (1x), peluang tiap nama sama persis; jika Anda memberi bobot ekstra (2x, 3x, 5x), peluang mengikuti bobot yang dipilih.",
  },
  {
    question: "Bagaimana cara menempel banyak nama dan menghapus pemenang?",
    answer:
      "Klik «Tambah Massal» lalu tempel daftar peserta dari WhatsApp atau Excel sekaligus. Setelah diputar, pilih hapus pemenang agar peserta yang sudah menang tidak terpilih dua kali dalam undian.",
  },
  {
    question: "Bisakah hasil atau daftar rolet putar dibagikan ke WhatsApp?",
    answer:
      "Bisa! Tekan «Bagikan Roda» untuk menyalin tautan khusus berbahasa Indonesia atau langsung kirim lewat WhatsApp agar teman dan anggota grup melihat roda yang sama.",
  },
  {
    question: "Apakah ringan dibuka lewat HP Android atau iPhone?",
    answer:
      "Ya. Tampilan dibuat khusus agar nyaman di layar HP mulai dari 320px ke atas dengan tombol besar, mode layar penuh, dan bebas registrasi.",
  },
];

export default function RodaPutarPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Roda Putar Online Gratis – Spin Nama & Undian",
    url: `${SITE_CONFIG.url}/roda-putar`,
    description:
      "Roda putar dan rolet putar online gratis untuk spin nama, arisan, undian, kelompok, dan permainan tanpa daftar.",
    featureList:
      "Roda putar online, Rolet putar acak, Spin nama massal, Hapus pemenang otomatis, Bagikan ke WhatsApp",
    inLanguage: "id",
  });

  const faqSchema = generateFAQSchema(FAQS, "id");

  const howToSchema = generateHowToSchema({
    name: "Cara Memakai Roda Putar Online Gratis",
    description: "Acak nama atau hadiah undian dalam tiga langkah cepat lewat HP atau laptop.",
    inLanguage: "id",
    steps: [
      {
        position: 1,
        name: "Pilih Contoh atau Tempel Daftar Nama",
        text: "Gunakan preset Nama, Ya atau Tidak, Angka, Undian, Kelompok, Makanan, Tantangan, atau Sepak Bola, atau tempel daftar peserta sekaligus.",
      },
      {
        position: 2,
        name: "Putar Roda Keberuntungan",
        text: "Tekan «Putar Roda!» untuk memilih satu nama atau pilihan secara acak kriptografis.",
      },
      {
        position: 3,
        name: "Bagikan Hasil via WhatsApp",
        text: "Hapus nama yang sudah terpilih bila perlu, lalu bagikan tautan roda putar langsung ke grup WhatsApp.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Beranda", item: `${SITE_CONFIG.url}/roda-putar` },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white" lang="id">
      <DocumentLangSync lang="id" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-8 lg:pb-14 lg:pt-8 pt-5 bg-gradient-to-b from-red-50/60 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <div className="text-center lg:mb-8 sm:mb-6 mb-4">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
              Roda Putar Online – Acak Nama dan Pilihan
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Putar <strong>roda putar</strong> atau <strong>rolet putar</strong> gratis untuk{" "}
              <strong>spin nama</strong>, undian, pembagian kelompok, dan pilihan cepat. Tanpa daftar,
              ringan di HP, mudah dibagikan ke WhatsApp.
            </p>
          </div>

          <HomeWheel
            defaultEntries={DEFAULT_ID_ENTRIES}
            storageKey="rodaPutarState"
            shareTargetPath="/roda-putar"
            locale="id"
            presetModes={ID_PRESETS}
          />
        </div>
      </section>

      <section className="py-8 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              Kegunaan Roda Putar &amp; Pengacak Nama Online
            </h2>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
              Praktis untuk arisan, kelas sekolah, giveaway media sosial, dan kumpul bersama teman.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: <IoShieldCheckmarkOutline className="text-xl text-red-600" />,
                bg: "from-red-50 to-orange-50",
                border: "border-red-200",
                title: "Acak Adil Tanpa Kecurangan",
                desc: "Rolet putar berjalan memakai Web Crypto API di perangkat Anda—setiap pilihan berbobot sama punya peluang setara.",
              },
              {
                icon: <IoSparklesOutline className="text-xl text-blue-600" />,
                bg: "from-blue-50 to-indigo-50",
                border: "border-blue-200",
                title: "8 Preset Siap Pakai",
                desc: "Langsung pilih Nama, Ya/Tidak, Angka, Undian, Kelompok, Makanan, Tantangan, atau klub Sepak Bola.",
              },
              {
                icon: <IoPhonePortraitOutline className="text-xl text-green-600" />,
                bg: "from-green-50 to-emerald-50",
                border: "border-green-200",
                title: "Tempel Daftar & Hapus Pemenang",
                desc: "Salin daftar nama dari grup WhatsApp sekaligus lalu hapus nama yang sudah keluar secara otomatis.",
              },
              {
                icon: <IoShareSocialOutline className="text-xl text-purple-600" />,
                bg: "from-purple-50 to-violet-50",
                border: "border-purple-200",
                title: "Kirim Link Lewat WhatsApp",
                desc: "Bagikan roda keberuntungan Anda ke teman lewat tautan langsung /roda-putar tanpa perlu login.",
              },
            ].map((card) => (
              <div key={card.title} className={`bg-gradient-to-br ${card.bg} p-4 rounded-xl border ${card.border}`}>
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center mb-3 shadow-xs">
                  {card.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-1.5 text-sm sm:text-base">{card.title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 lg:py-12 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 text-center mb-6">
            Pertanyaan Umum Seputar Roda Putar
          </h2>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group bg-white rounded-xl p-4 sm:p-5 border border-gray-200">
                <summary className="font-bold text-gray-900 text-sm sm:text-base cursor-pointer list-none flex items-center justify-between gap-2">
                  <span>{faq.question}</span>
                  <span className="text-gray-400 text-xs group-open:rotate-180 transition-transform flex-shrink-0">▼</span>
                </summary>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-2.5">{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-2 text-xs">
            <Link href="/" hrefLang="en" className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-blue-400 font-semibold">
              <IoGlobeOutline className="w-3.5 h-3.5" /> English Version
            </Link>
            <Link href="/ruleta-aleatoria" hrefLang="es" className="px-3.5 py-2 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-red-400 font-semibold">
              Español: Ruleta Aleatoria
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
