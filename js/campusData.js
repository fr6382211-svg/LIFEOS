/**
 * Referensi Top 10 PTN & Top 10 PTS per klaster jurusan rekomendasi
 * Data daya tampung, peminat, rasio persaingan, dan estimasi nilai rapor/UTBK diterima
 * merupakan acuan referensi SNBP/SNBT & PMB tahun sebelumnya untuk membantu pemetaan strategi.
 */
export const CAMPUS_BENCHMARKS = {
  man: {
    label: 'S1 Manajemen / Akuntansi',
    ptn: [
      { name: 'Universitas Jenderal Soedirman (UNSOED)', tampung: 48, peminat: 860, rasio: '1 : 18', rapor: '86.5 – 89.0', utbk: '605 – 635' },
      { name: 'Universitas Jember (UNEJ)', tampung: 56, peminat: 840, rasio: '1 : 15', rapor: '86.0 – 88.5', utbk: '595 – 625' },
      { name: 'UPN "Veteran" Jawa Timur', tampung: 70, peminat: 1050, rasio: '1 : 15', rapor: '86.0 – 88.5', utbk: '595 – 625' },
      { name: 'UPN "Veteran" Yogyakarta', tampung: 60, peminat: 1080, rasio: '1 : 18', rapor: '87.0 – 89.5', utbk: '615 – 645' },
      { name: 'Universitas Negeri Semarang (UNNES)', tampung: 58, peminat: 1160, rasio: '1 : 20', rapor: '87.5 – 89.5', utbk: '620 – 645' },
      { name: 'Universitas Negeri Surabaya (UNESA)', tampung: 64, peminat: 1150, rasio: '1 : 18', rapor: '87.0 – 89.5', utbk: '615 – 640' },
      { name: 'Universitas Negeri Malang (UM)', tampung: 54, peminat: 1130, rasio: '1 : 21', rapor: '88.0 – 90.0', utbk: '625 – 650' },
      { name: 'Universitas Negeri Yogyakarta (UNY)', tampung: 35, peminat: 1100, rasio: '1 : 31', rapor: '88.5 – 90.5', utbk: '635 – 660' },
      { name: 'Universitas Sebelas Maret (UNS)', tampung: 45, peminat: 1250, rasio: '1 : 28', rapor: '89.5 – 91.5', utbk: '650 – 675' },
      { name: 'Universitas Diponegoro (UNDIP)', tampung: 55, peminat: 1500, rasio: '1 : 27', rapor: '90.5 – 92.5', utbk: '665 – 690' }
    ],
    pts: [
      { name: 'Universitas Prasetiya Mulya', tampung: 240, peminat: 1440, rasio: '1 : 6', rapor: '85.0 – 89.0', utbk: 'Tes / Rapor' },
      { name: 'BINUS University', tampung: 320, peminat: 1600, rasio: '1 : 5', rapor: '82.0 – 87.0', utbk: 'Tes / Rapor' },
      { name: 'Telkom University', tampung: 280, peminat: 1680, rasio: '1 : 6', rapor: '83.0 – 88.0', utbk: 'UTBK ≥ 560' },
      { name: 'Universitas Katolik Parahyangan (UNPAR)', tampung: 180, peminat: 900, rasio: '1 : 5', rapor: '83.0 – 87.5', utbk: 'Tes / Rapor' },
      { name: 'Universitas Pelita Harapan (UPH)', tampung: 200, peminat: 800, rasio: '1 : 4', rapor: '80.0 – 86.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Trisakti', tampung: 260, peminat: 1040, rasio: '1 : 4', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Tarumanagara (UNTAR)', tampung: 240, peminat: 960, rasio: '1 : 4', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Islam Indonesia (UII)', tampung: 250, peminat: 1250, rasio: '1 : 5', rapor: '82.0 – 87.0', utbk: 'UTBK ≥ 540' },
      { name: 'Universitas Muhammadiyah Yogyakarta (UMY)', tampung: 260, peminat: 1300, rasio: '1 : 5', rapor: '81.0 – 86.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Surabaya (UBAYA)', tampung: 180, peminat: 720, rasio: '1 : 4', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' }
    ]
  },
  hi: {
    label: 'S1 Hubungan Internasional / Sastra Inggris',
    ptn: [
      { name: 'Universitas Jember (UNEJ)', tampung: 36, peminat: 540, rasio: '1 : 15', rapor: '86.0 – 88.5', utbk: '595 – 625' },
      { name: 'Universitas Jenderal Soedirman (UNSOED)', tampung: 32, peminat: 576, rasio: '1 : 18', rapor: '86.5 – 89.0', utbk: '605 – 635' },
      { name: 'UPN "Veteran" Jawa Timur', tampung: 44, peminat: 704, rasio: '1 : 16', rapor: '86.5 – 89.0', utbk: '600 – 630' },
      { name: 'Universitas Andalas (UNAND)', tampung: 34, peminat: 544, rasio: '1 : 16', rapor: '86.5 – 89.0', utbk: '600 – 630' },
      { name: 'Universitas Hasanuddin (UNHAS)', tampung: 30, peminat: 540, rasio: '1 : 18', rapor: '87.5 – 90.0', utbk: '610 – 640' },
      { name: 'UPN "Veteran" Yogyakarta', tampung: 36, peminat: 720, rasio: '1 : 20', rapor: '88.0 – 90.5', utbk: '625 – 650' },
      { name: 'UPN "Veteran" Jakarta', tampung: 40, peminat: 880, rasio: '1 : 22', rapor: '88.5 – 91.0', utbk: '635 – 660' },
      { name: 'Universitas Sebelas Maret (UNS)', tampung: 18, peminat: 680, rasio: '1 : 38', rapor: '89.5 – 91.5', utbk: '650 – 675' },
      { name: 'Universitas Brawijaya (UB)', tampung: 50, peminat: 1150, rasio: '1 : 23', rapor: '89.5 – 92.0', utbk: '655 – 680' },
      { name: 'Universitas Diponegoro (UNDIP)', tampung: 42, peminat: 1050, rasio: '1 : 25', rapor: '90.0 – 92.5', utbk: '665 – 690' }
    ],
    pts: [
      { name: 'Universitas Katolik Parahyangan (UNPAR)', tampung: 140, peminat: 840, rasio: '1 : 6', rapor: '84.0 – 88.5', utbk: 'Tes / Rapor' },
      { name: 'BINUS University', tampung: 160, peminat: 800, rasio: '1 : 5', rapor: '82.0 – 87.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Muhammadiyah Yogyakarta (UMY)', tampung: 180, peminat: 900, rasio: '1 : 5', rapor: '82.0 – 87.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Pelita Harapan (UPH)', tampung: 120, peminat: 480, rasio: '1 : 4', rapor: '81.0 – 86.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Islam Indonesia (UII)', tampung: 150, peminat: 750, rasio: '1 : 5', rapor: '82.0 – 86.5', utbk: 'UTBK ≥ 540' },
      { name: 'Universitas Pertamina', tampung: 100, peminat: 500, rasio: '1 : 5', rapor: '82.0 – 86.5', utbk: 'UTBK ≥ 550' },
      { name: 'President University', tampung: 120, peminat: 480, rasio: '1 : 4', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Paramadina', tampung: 100, peminat: 400, rasio: '1 : 4', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Al-Azhar Indonesia', tampung: 110, peminat: 440, rasio: '1 : 4', rapor: '79.0 – 84.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Pasundan (UNPAS)', tampung: 130, peminat: 520, rasio: '1 : 4', rapor: '79.0 – 84.0', utbk: 'Tes / Rapor' }
    ]
  },
  si: {
    label: 'S1 Sistem Informasi',
    ptn: [
      { name: 'Universitas Jember (UNEJ)', tampung: 42, peminat: 630, rasio: '1 : 15', rapor: '86.0 – 88.5', utbk: '595 – 625' },
      { name: 'UPN "Veteran" Jawa Timur', tampung: 70, peminat: 1050, rasio: '1 : 15', rapor: '86.5 – 89.0', utbk: '605 – 635' },
      { name: 'UPN "Veteran" Yogyakarta', tampung: 52, peminat: 936, rasio: '1 : 18', rapor: '87.0 – 89.5', utbk: '615 – 645' },
      { name: 'Universitas Negeri Surabaya (UNESA)', tampung: 56, peminat: 952, rasio: '1 : 17', rapor: '87.0 – 89.5', utbk: '610 – 640' },
      { name: 'Universitas Negeri Semarang (UNNES)', tampung: 48, peminat: 912, rasio: '1 : 19', rapor: '87.5 – 89.5', utbk: '620 – 645' },
      { name: 'Universitas Jenderal Soedirman (UNSOED)', tampung: 40, peminat: 760, rasio: '1 : 19', rapor: '87.5 – 89.5', utbk: '620 – 645' },
      { name: 'Universitas Negeri Malang (UM)', tampung: 45, peminat: 900, rasio: '1 : 20', rapor: '88.0 – 90.0', utbk: '625 – 650' },
      { name: 'Universitas Sebelas Maret (UNS)', tampung: 45, peminat: 1125, rasio: '1 : 25', rapor: '89.5 – 91.5', utbk: '650 – 675' },
      { name: 'Universitas Brawijaya (UB)', tampung: 65, peminat: 1430, rasio: '1 : 22', rapor: '90.0 – 92.0', utbk: '660 – 685' },
      { name: 'Universitas Diponegoro (UNDIP)', tampung: 55, peminat: 1265, rasio: '1 : 23', rapor: '90.5 – 92.5', utbk: '665 – 690' }
    ],
    pts: [
      { name: 'BINUS University', tampung: 350, peminat: 2100, rasio: '1 : 6', rapor: '83.0 – 88.0', utbk: 'Tes / Rapor' },
      { name: 'Telkom University', tampung: 320, peminat: 2240, rasio: '1 : 7', rapor: '84.0 – 89.0', utbk: 'UTBK ≥ 575' },
      { name: 'Universitas Multimedia Nusantara (UMN)', tampung: 200, peminat: 1000, rasio: '1 : 5', rapor: '82.0 – 87.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Islam Indonesia (UII)', tampung: 220, peminat: 1100, rasio: '1 : 5', rapor: '82.0 – 87.0', utbk: 'UTBK ≥ 550' },
      { name: 'Universitas Amikom Yogyakarta', tampung: 280, peminat: 1400, rasio: '1 : 5', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Gunadarma', tampung: 300, peminat: 1200, rasio: '1 : 4', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Tarumanagara (UNTAR)', tampung: 180, peminat: 720, rasio: '1 : 4', rapor: '81.0 – 86.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Atma Jaya Yogyakarta (UAJY)', tampung: 160, peminat: 640, rasio: '1 : 4', rapor: '81.0 – 86.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Surabaya (UBAYA)', tampung: 150, peminat: 600, rasio: '1 : 4', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Mercu Buana', tampung: 200, peminat: 800, rasio: '1 : 4', rapor: '79.0 – 84.0', utbk: 'Tes / Rapor' }
    ]
  },
  kwu: {
    label: 'S1 Kewirausahaan / Bisnis Digital',
    ptn: [
      { name: 'Universitas Negeri Surabaya (UNESA)', tampung: 52, peminat: 884, rasio: '1 : 17', rapor: '86.5 – 89.0', utbk: '605 – 635' },
      { name: 'UPN "Veteran" Jawa Timur', tampung: 60, peminat: 960, rasio: '1 : 16', rapor: '86.0 – 88.5', utbk: '600 – 630' },
      { name: 'Universitas Pendidikan Indonesia (UPI)', tampung: 45, peminat: 855, rasio: '1 : 19', rapor: '87.0 – 89.5', utbk: '615 – 645' },
      { name: 'Universitas Negeri Jakarta (UNJ)', tampung: 42, peminat: 882, rasio: '1 : 21', rapor: '87.5 – 90.0', utbk: '620 – 650' },
      { name: 'Universitas Negeri Makassar (UNM)', tampung: 48, peminat: 672, rasio: '1 : 14', rapor: '85.5 – 88.0', utbk: '585 – 615' },
      { name: 'Universitas Negeri Malang (UM)', tampung: 40, peminat: 800, rasio: '1 : 20', rapor: '87.5 – 89.5', utbk: '620 – 645' },
      { name: 'Universitas Sebelas Maret (UNS)', tampung: 36, peminat: 828, rasio: '1 : 23', rapor: '88.5 – 91.0', utbk: '640 – 665' },
      { name: 'Universitas Brawijaya (UB)', tampung: 50, peminat: 1100, rasio: '1 : 22', rapor: '89.0 – 91.5', utbk: '650 – 675' },
      { name: 'Universitas Padjadjaran (UNPAD)', tampung: 44, peminat: 1144, rasio: '1 : 26', rapor: '90.0 – 92.5', utbk: '665 – 690' },
      { name: 'IPB University (Sekolah Bisnis)', tampung: 48, peminat: 1152, rasio: '1 : 24', rapor: '90.0 – 92.0', utbk: '660 – 685' }
    ],
    pts: [
      { name: 'Universitas Prasetiya Mulya', tampung: 220, peminat: 1320, rasio: '1 : 6', rapor: '84.0 – 88.5', utbk: 'Tes / Rapor' },
      { name: 'Universitas Ciputra Surabaya', tampung: 240, peminat: 1200, rasio: '1 : 5', rapor: '82.0 – 87.0', utbk: 'Tes / Rapor' },
      { name: 'BINUS University', tampung: 260, peminat: 1300, rasio: '1 : 5', rapor: '82.0 – 87.0', utbk: 'Tes / Rapor' },
      { name: 'Telkom University', tampung: 240, peminat: 1440, rasio: '1 : 6', rapor: '83.0 – 88.0', utbk: 'UTBK ≥ 560' },
      { name: 'Universitas Multimedia Nusantara (UMN)', tampung: 160, peminat: 800, rasio: '1 : 5', rapor: '81.0 – 86.0', utbk: 'Tes / Rapor' },
      { name: 'Podomoro University', tampung: 120, peminat: 480, rasio: '1 : 4', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Islam Indonesia (UII)', tampung: 180, peminat: 900, rasio: '1 : 5', rapor: '81.0 – 86.0', utbk: 'UTBK ≥ 540' },
      { name: 'Universitas Muhammadiyah Yogyakarta (UMY)', tampung: 180, peminat: 720, rasio: '1 : 4', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Tarumanagara (UNTAR)', tampung: 180, peminat: 720, rasio: '1 : 4', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Katolik Parahyangan (UNPAR)', tampung: 140, peminat: 560, rasio: '1 : 4', rapor: '82.0 – 87.0', utbk: 'Tes / Rapor' }
    ]
  },
  ti: {
    label: 'S1 Teknik Informatika / Ilmu Komputer',
    ptn: [
      { name: 'Universitas Jember (UNEJ)', tampung: 45, peminat: 765, rasio: '1 : 17', rapor: '86.5 – 89.0', utbk: '605 – 635' },
      { name: 'UPN "Veteran" Jawa Timur', tampung: 75, peminat: 1275, rasio: '1 : 17', rapor: '86.5 – 89.0', utbk: '610 – 640' },
      { name: 'UPN "Veteran" Yogyakarta', tampung: 56, peminat: 1120, rasio: '1 : 20', rapor: '87.5 – 90.0', utbk: '625 – 655' },
      { name: 'Universitas Negeri Surabaya (UNESA)', tampung: 54, peminat: 1026, rasio: '1 : 19', rapor: '87.5 – 89.5', utbk: '620 – 650' },
      { name: 'Universitas Negeri Semarang (UNNES)', tampung: 50, peminat: 1050, rasio: '1 : 21', rapor: '88.0 – 90.0', utbk: '630 – 655' },
      { name: 'Universitas Jenderal Soedirman (UNSOED)', tampung: 42, peminat: 882, rasio: '1 : 21', rapor: '88.0 – 90.0', utbk: '630 – 655' },
      { name: 'Universitas Negeri Malang (UM)', tampung: 48, peminat: 1056, rasio: '1 : 22', rapor: '88.5 – 90.5', utbk: '635 – 665' },
      { name: 'Universitas Sebelas Maret (UNS)', tampung: 40, peminat: 1120, rasio: '1 : 28', rapor: '90.0 – 92.0', utbk: '660 – 690' },
      { name: 'Universitas Brawijaya (UB)', tampung: 70, peminat: 1750, rasio: '1 : 25', rapor: '90.5 – 92.5', utbk: '670 – 695' },
      { name: 'Universitas Diponegoro (UNDIP)', tampung: 55, peminat: 1430, rasio: '1 : 26', rapor: '91.0 – 93.0', utbk: '675 – 700' }
    ],
    pts: [
      { name: 'BINUS University', tampung: 400, peminat: 2400, rasio: '1 : 6', rapor: '83.0 – 88.0', utbk: 'Tes / Rapor' },
      { name: 'Telkom University', tampung: 360, peminat: 2520, rasio: '1 : 7', rapor: '84.0 – 89.0', utbk: 'UTBK ≥ 580' },
      { name: 'Universitas Multimedia Nusantara (UMN)', tampung: 200, peminat: 1000, rasio: '1 : 5', rapor: '82.0 – 87.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Islam Indonesia (UII)', tampung: 220, peminat: 1100, rasio: '1 : 5', rapor: '82.0 – 87.0', utbk: 'UTBK ≥ 555' },
      { name: 'Universitas Amikom Yogyakarta', tampung: 300, peminat: 1500, rasio: '1 : 5', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Gunadarma', tampung: 320, peminat: 1280, rasio: '1 : 4', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Tarumanagara (UNTAR)', tampung: 180, peminat: 720, rasio: '1 : 4', rapor: '81.0 – 86.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Atma Jaya Yogyakarta (UAJY)', tampung: 160, peminat: 640, rasio: '1 : 4', rapor: '81.0 – 86.0', utbk: 'Tes / Rapor' },
      { name: 'Universitas Surabaya (UBAYA)', tampung: 160, peminat: 640, rasio: '1 : 4', rapor: '80.0 – 85.0', utbk: 'Tes / Rapor' },
      { name: 'Institut Teknologi Nasional (ITENAS)', tampung: 150, peminat: 600, rasio: '1 : 4', rapor: '79.0 – 84.0', utbk: 'Tes / Rapor' }
    ]
  }
};

export function getCampusBenchmarkForMajor(majorId) {
  if (majorId === 'hi') return CAMPUS_BENCHMARKS.hi;
  if (majorId === 'kwu') return CAMPUS_BENCHMARKS.kwu;
  if (majorId === 'si') return CAMPUS_BENCHMARKS.si;
  if (majorId === 'ti' || majorId === 'ds' || majorId === 'te') return CAMPUS_BENCHMARKS.ti;
  return CAMPUS_BENCHMARKS.man;
}
