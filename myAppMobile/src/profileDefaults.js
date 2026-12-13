// Data awal profil dipakai bersama oleh halaman Profil dan Jelajah.
// Level (0-100) pada Hard Skill ikut tampil di Skill Meter halaman Jelajah.
export const hardSkillsAwal = [
  { nama: 'HTML', jenis: 'Hard Skill', level: 90 },
  { nama: 'CSS', jenis: 'Hard Skill', level: 90 },
  { nama: 'Laravel', jenis: 'Hard Skill', level: 85 },
  { nama: 'PHP', jenis: 'Hard Skill', level: 75 },
  { nama: 'MySQL', jenis: 'Hard Skill', level: 60 },
  { nama: 'Python', jenis: 'Hard Skill', level: 60 },
  { nama: 'JavaScript', jenis: 'Hard Skill', level: 40 },
  { nama: 'React', jenis: 'Hard Skill', level: 15 },
  { nama: 'Ionic', jenis: 'Hard Skill', level: 15 },
];

export const softSkillsAwal = ['Komunikasi', 'Kerja Tim', 'Manajemen Waktu', 'Problem Solving'].map((nama) => ({ nama, jenis: 'Soft Skill' }));

// Sebutan tingkat penguasaan agar angka persen mudah dipahami.
export const tingkat = (level) => (level >= 70 ? 'Mahir' : level >= 40 ? 'Menengah' : 'Pemula');
