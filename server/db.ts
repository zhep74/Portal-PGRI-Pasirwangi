import fs from 'fs';
import path from 'path';
import bcryptjs from 'bcryptjs';
import { 
  User, Slider, Profile, News, Category, Gallery, Agenda, Download, Contact, Setting, Pengurus, Anggota 
} from '../src/types';

const DB_DIR = path.join(process.cwd(), 'database');
const DB_FILE = path.join(DB_DIR, 'db.json');
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

// Ensure database and uploads folders exist
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Generate a simple colored placeholder image if file doesn't exist
function createPlaceholderImage(fileName: string, color: string, text: string) {
  const filePath = path.join(UPLOADS_DIR, fileName);
  if (fs.existsSync(filePath)) return;

  // Simple transparent PNG or mock SVG-based base64 representation written as file
  // For simplicity, we can write a tiny valid 1x1 transparent PNG or SVG
  // But wait, we can just write a clean SVG that the browser can render if we name it .svg, 
  // or we can write a tiny PNG base64 string.
  // A tiny 1x1 transparent PNG:
  const base64Png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
  fs.writeFileSync(filePath, Buffer.from(base64Png, 'base64'));
}

// Ensure initial empty placeholders exist so no broken images initially
createPlaceholderImage('logo-pgri.png', '#0000FF', 'LOGO');
createPlaceholderImage('favicon.ico', '#0000FF', 'ICO');
createPlaceholderImage('ketua.png', '#FFCC00', 'KETUA');
createPlaceholderImage('banner1.png', '#0066FF', 'BANNER1');
createPlaceholderImage('banner2.png', '#0099FF', 'BANNER2');
createPlaceholderImage('news1.png', '#990000', 'NEWS1');
createPlaceholderImage('news2.png', '#009900', 'NEWS2');
createPlaceholderImage('pengurus1.png', '#666666', 'ASEP');
createPlaceholderImage('pengurus2.png', '#666666', 'DEDDY');
createPlaceholderImage('pengurus3.png', '#666666', 'ENDANG');
createPlaceholderImage('pengurus4.png', '#666666', 'SITI');
createPlaceholderImage('gallery1.png', '#FF00CC', 'GALLERY1');

// Mock empty documents
const samplePdf = 'JVBERi0xLjQKJVRBU0stMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDYKL1R5cGUgL1BhZ2VzCi9LaWRzIFszIDAgUl0KL0NvdW50IDEKPj4KZW5kb2JqCjMgMCBvYmoKPDYKL1R5cGUgL1BhZ2UKL1BhcmVudCAyIDAgUgovTWVkaWFCb3ggWzAgMCA1OTUgODQyXQovQ29udGVudHMgNCAwIFIKPj4KZW5kb2JqCjQgMCBvYmoKPDYKL0xlbmd0aCA0OQo+PgpzdHJlYW0KQlQgL0YxIDEyIFRmIDcwIDcwMCBUZCAoRm9ybXVsaXIgUGVuZGFmdGFyYW4gUEdSSSBQYXNpcndhbmdpKSBUaiBFVAplbmRzdHJlYW0KZW5kb2JqCnZlcmZpZWQ=';
fs.writeFileSync(path.join(UPLOADS_DIR, 'form-pendaftaran.pdf'), Buffer.from(samplePdf, 'base64'));
fs.writeFileSync(path.join(UPLOADS_DIR, 'ad-art-pgri.pdf'), Buffer.from(samplePdf, 'base64'));

export interface DatabaseSchema {
  users: User[];
  sliders: Slider[];
  profiles: Profile;
  news: News[];
  categories: Category[];
  galleries: Gallery[];
  agendas: Agenda[];
  downloads: Download[];
  contacts: Contact[];
  settings: Setting;
  pengurus: Pengurus[];
  anggota: Anggota[];
}

const defaultDb: DatabaseSchema = {
  users: [
    {
      id: '1',
      username: 'adminpgri',
      // 'admin123' hashed using bcrypt
      passwordHash: bcryptjs.hashSync('admin123', 10)
    }
  ],
  sliders: [
    {
      id: 'slider-1',
      title: 'Selamat Datang di Portal Resmi PGRI Pasirwangi',
      subtitle: 'Transformasi Pendidikan Menuju Indonesia Emas 2045',
      image: '/uploads/banner1.png',
      link: '#profil',
      active: true
    },
    {
      id: 'slider-2',
      title: 'Bergerak Dengan Hati, Puluhkan Pendidikan',
      subtitle: 'Bersama PGRI Pasirwangi Mewujudkan Dedikasi Tanpa Batas',
      image: '/uploads/banner2.png',
      link: '#berita',
      active: true
    }
  ],
  profiles: {
    id: 'profile-1',
    history: 'Persatuan Guru Republik Indonesia (PGRI) Cabang Kecamatan Pasirwangi berdiri sebagai wadah perjuangan, pengabdian, dan kemitraan para guru di wilayah Kecamatan Pasirwangi, Kabupaten Garut. Sejak didirikan, PGRI Cabang Pasirwangi senantiasa berkomitmen meningkatkan profesionalisme, kesejahteraan, serta perlindungan bagi seluruh pendidik dan tenaga kependidikan, sekaligus aktif menyukseskan program pencerdasan anak bangsa khususnya di wilayah Garut.',
    welcomeMessage: 'Assalamualaikum Warahmatullahi Wabarakatuh, Salam sejahtera untuk kita semua, Hidup Guru! Hidup PGRI! Solidaritas! Yess! Selamat datang di website resmi PGRI Cabang Kecamatan Pasirwangi. Website ini hadir sebagai media informasi, komunikasi, dan pelayanan digital bagi seluruh anggota PGRI serta masyarakat luas. Mari bersama kita tingkatkan kompetensi dan dedikasi demi kemajuan pendidikan di Pasirwangi.',
    welcomeImage: '/uploads/ketua.png',
    welcomeName: 'Asep Akon, S.Pd',
    welcomeRole: 'Ketua Cabang PGRI Kecamatan Pasirwangi',
    vision: 'Terwujudnya PGRI sebagai organisasi profesi terpercaya, dinamis, dan berwibawa dalam meningkatkan mutu pendidik, kesejahteraan anggota, serta memajukan sistem pendidikan nasional.',
    mission: [
      'Meningkatkan profesionalitas guru melalui pelatihan dan pengembangan kapasitas berkelanjutan.',
      'Memperjuangkan hak-hak konstitusional, kesejahteraan, dan perlindungan hukum bagi pendidik.',
      'Membangun soliditas, solidaritas, dan jejaring kemitraan strategis yang harmonis.',
      'Menyediakan layanan informasi publik dan administratif yang cepat, transparan, dan berbasis teknologi.'
    ]
  },
  categories: [
    { id: 'cat-1', name: 'Pendidikan', slug: 'pendidikan' },
    { id: 'cat-2', name: 'Kegiatan Organisasi', slug: 'kegiatan-organisasi' },
    { id: 'cat-3', name: 'Pengumuman', slug: 'pengumuman' }
  ],
  news: [
    {
      id: 'news-1',
      title: 'Rapat Anggota Tahunan PGRI Cabang Pasirwangi Berlangsung Khidmat',
      image: '/uploads/news1.png',
      content: 'Kecamatan Pasirwangi mengadakan Rapat Anggota Tahunan yang dihadiri oleh seluruh pengurus ranting. Acara ini mengevaluasi kinerja tahunan serta merencanakan program kerja strategis ke depan, termasuk peningkatan kompetensi digital guru.',
      categoryId: 'cat-2',
      createdAt: new Date('2026-06-25T10:00:00Z').toISOString(),
      dateStr: '2026-06-25'
    },
    {
      id: 'news-2',
      title: 'Pelatihan Implementasi Kurikulum Merdeka bagi Guru Sekolah Dasar',
      image: '/uploads/news2.png',
      content: 'Dalam rangka menyukseskan Merdeka Belajar, PGRI Cabang Pasirwangi memfasilitasi workshop Implementasi Kurikulum Merdeka di Gedung Guru Pasirwangi. Narasumber ahli diundang untuk mendampingi guru menyusun modul ajar interaktif.',
      categoryId: 'cat-1',
      createdAt: new Date('2026-06-20T08:30:00Z').toISOString(),
      dateStr: '2026-06-20'
    }
  ],
  pengurus: [
    { id: 'p-1', name: 'Asep Akon, S.Pd', role: 'Ketua Cabang', period: '2025 - 2030', image: '/uploads/pengurus1.png' },
    { id: 'p-2', name: 'H. Deddy S, M.Pd', role: 'Wakil Ketua', period: '2025 - 2030', image: '/uploads/pengurus2.png' },
    { id: 'p-3', name: 'Endang, S.Pd.SD', role: 'Sekretaris', period: '2025 - 2030', image: '/uploads/pengurus3.png' },
    { id: 'p-4', name: 'Siti Aminah, S.Pd', role: 'Bendahara', period: '2025 - 2030', image: '/uploads/pengurus4.png' }
  ],
  galleries: [
    {
      id: 'gal-1',
      type: 'photo',
      name: 'Upacara Hari Guru Nasional Kecamatan Pasirwangi',
      url: '/uploads/gallery1.png',
      album: 'Hari Guru'
    },
    {
      id: 'gal-2',
      type: 'video',
      name: 'Video Profil PGRI Kecamatan Pasirwangi',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      album: 'Kegiatan'
    }
  ],
  agendas: [
    {
      id: 'agenda-1',
      title: 'Workshop Peningkatan Mutu Guru Pasirwangi',
      date: '2026-07-10',
      time: '08:00 - Selesai',
      location: 'Aula PGRI Kecamatan Pasirwangi',
      description: 'Workshop intensif pelatihan metode pembelajaran berbasis AI dan teknologi pendidikan modern.'
    },
    {
      id: 'agenda-2',
      title: 'Donor Darah HUT PGRI ke-81',
      date: '2026-07-25',
      time: '09:00 - 13:00',
      location: 'Sekretariat PGRI Pasirwangi',
      description: 'Bakti sosial donor darah terbuka untuk guru dan masyarakat umum bekerjasama dengan PMI.'
    }
  ],
  downloads: [
    {
      id: 'dl-1',
      title: 'Formulir Pendaftaran Anggota Baru PGRI',
      fileType: 'PDF',
      url: '/uploads/form-pendaftaran.pdf',
      size: '145 KB',
      date: '2026-06-15'
    },
    {
      id: 'dl-2',
      title: 'AD-ART PGRI Hasil Kongres XXIII',
      fileType: 'PDF',
      url: '/uploads/ad-art-pgri.pdf',
      size: '1.2 MB',
      date: '2026-06-10'
    }
  ],
  contacts: [
    {
      id: 'msg-1',
      name: 'Budi Santoso',
      email: 'budi@gmail.com',
      subject: 'Tanya Keanggotaan',
      message: 'Saya guru baru di SDN 1 Pasirwangi, bagaimana cara daftar kartu anggota PGRI?',
      date: '2026-06-29 14:20:00'
    }
  ],
  settings: {
    id: 'setting-1',
    siteName: 'PGRI Cabang Pasirwangi',
    logo: '/uploads/logo-pgri.png',
    favicon: '/uploads/favicon.ico',
    address: 'Jl. Pasirwangi No. 45, Kecamatan Pasirwangi, Kabupaten Garut, Jawa Barat 44161',
    email: 'pgripasirwangi@gmail.com',
    phone: '+6281234567890',
    whatsapp: '6281234567890',
    facebook: 'https://facebook.com/pgri.pasirwangi',
    instagram: 'https://instagram.com/pgri.pasirwangi',
    youtube: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
    footer: 'Cabang PGRI Kecamatan Pasirwangi',
    copyright: '© 2026 Cabang PGRI Kecamatan Pasirwangi. Developer Asep Akon, S.Pd',
    seoTitle: 'PGRI Cabang Kecamatan Pasirwangi - Portal Resmi Organisasi Guru',
    seoDescription: 'Portal Resmi Persatuan Guru Republik Indonesia (PGRI) Cabang Kecamatan Pasirwangi, Kabupaten Garut. Informasi kepengurusan, berita, agenda, dan layanan anggota.',
    metaKeywords: 'pgri, pasirwangi, garut, guru, persatuan guru, organisasi guru',
    navbarColor: 'blue'
  },
  anggota: []
};

// If db.json doesn't exist, create it with defaults
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify(defaultDb, null, 2));
}

// Memory Cache / Local read-write
let databaseInMemory: DatabaseSchema = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
if (!databaseInMemory.anggota) {
  databaseInMemory.anggota = [];
}

// ==================== SUPABASE INTEGRATION ====================
import { createClient } from '@supabase/supabase-js';

// Load Supabase credentials with hardcoded defaults from user request
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://bnyupwioepgpbualvtkr.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_KEY || 'sb_publishable_zMTVYJpfU_Yh2z43OhgDDw_I05MEQdr';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: false
  }
});

// Cache status of connection
let isSupabaseConnected = false;
let supabaseErrorMsg: string | null = null;

export async function testSupabaseConnection(): Promise<{ connected: boolean; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('site_data')
      .select('id')
      .eq('id', 'main_db')
      .maybeSingle();

    if (error) {
      isSupabaseConnected = false;
      supabaseErrorMsg = error.message;
      return { connected: false, error: error.message };
    }

    isSupabaseConnected = true;
    supabaseErrorMsg = null;
    return { connected: true, error: null };
  } catch (err: any) {
    isSupabaseConnected = false;
    supabaseErrorMsg = err.message || String(err);
    return { connected: false, error: supabaseErrorMsg };
  }
}

// Synchronize state from Supabase on startup
export async function initSupabase() {
  console.log(`[Supabase] Menghubungkan ke ${SUPABASE_URL}...`);
  try {
    const { data, error } = await supabase
      .from('site_data')
      .select('data')
      .eq('id', 'main_db')
      .maybeSingle();

    if (error) {
      console.warn('[Supabase] Gagal memuat data utama (Mungkin tabel "site_data" belum dibuat):', error.message);
      supabaseErrorMsg = error.message;
      isSupabaseConnected = false;
      return;
    }

    if (data && data.data) {
      console.log('[Supabase] Berhasil memuat & menyelaraskan data dari database awan!');
      databaseInMemory = data.data as DatabaseSchema;
      // Guarantee some arrays exist
      if (!databaseInMemory.anggota) databaseInMemory.anggota = [];
      if (!databaseInMemory.users) databaseInMemory.users = defaultDb.users;
      
      // Update local file cache
      fs.writeFileSync(DB_FILE, JSON.stringify(databaseInMemory, null, 2));
      isSupabaseConnected = true;
      supabaseErrorMsg = null;
    } else {
      // Data main_db hasn't been created yet, let's seed it!
      console.log('[Supabase] Data "main_db" belum ditemukan. Mencoba inisialisasi awal...');
      const { error: insertError } = await supabase
        .from('site_data')
        .insert([{ id: 'main_db', data: databaseInMemory }]);

      if (insertError) {
        console.warn('[Supabase] Gagal menginisialisasi baris data awal:', insertError.message);
        supabaseErrorMsg = insertError.message;
      } else {
        console.log('[Supabase] Sukses menginisialisasi baris data awal di cloud!');
        isSupabaseConnected = true;
        supabaseErrorMsg = null;
      }
    }
  } catch (err: any) {
    console.warn('[Supabase] Terjadi kesalahan saat inisialisasi:', err.message || err);
    supabaseErrorMsg = err.message || String(err);
    isSupabaseConnected = false;
  }
}

export function saveDatabase() {
  // Always save locally first as safe fallback
  fs.writeFileSync(DB_FILE, JSON.stringify(databaseInMemory, null, 2));

  // Sync with Supabase in background
  (async () => {
    try {
      const { error } = await supabase
        .from('site_data')
        .upsert({ id: 'main_db', data: databaseInMemory, updated_at: new Date().toISOString() });

      if (error) {
        console.warn('[Supabase Sync Error] Gagal menyimpan data:', error.message);
        supabaseErrorMsg = error.message;
        isSupabaseConnected = false;
      } else {
        console.log('[Supabase Sync Success] Berhasil menyelaraskan perubahan data ke cloud!');
        isSupabaseConnected = true;
        supabaseErrorMsg = null;
      }
    } catch (err: any) {
      console.warn('[Supabase Sync Error] Kesalahan koneksi:', err.message || err);
      supabaseErrorMsg = err.message || String(err);
      isSupabaseConnected = false;
    }
  })();
}

export async function forceSyncSupabase(): Promise<{ success: boolean; error: string | null }> {
  try {
    // Write locally first
    fs.writeFileSync(DB_FILE, JSON.stringify(databaseInMemory, null, 2));

    const { error } = await supabase
      .from('site_data')
      .upsert({ id: 'main_db', data: databaseInMemory, updated_at: new Date().toISOString() });

    if (error) {
      supabaseErrorMsg = error.message;
      isSupabaseConnected = false;
      return { success: false, error: error.message };
    }

    isSupabaseConnected = true;
    supabaseErrorMsg = null;
    return { success: true, error: null };
  } catch (err: any) {
    const msg = err.message || String(err);
    supabaseErrorMsg = msg;
    isSupabaseConnected = false;
    return { success: false, error: msg };
  }
}

export function getDatabase(): DatabaseSchema {
  return databaseInMemory;
}

export function updateDatabase(newDb: Partial<DatabaseSchema>) {
  databaseInMemory = { ...databaseInMemory, ...newDb };
  saveDatabase();
}


// Function to safely decode base64 file upload
export function saveBase64File(base64Data: string, originalName: string): string {
  // Extract format
  const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error('Invalid base64 file format');
  }

  const fileBuffer = Buffer.from(matches[2], 'base64');
  const ext = path.extname(originalName) || '.bin';
  
  // Clean filename to prevent path traversal
  const cleanBase = path.basename(originalName, ext).replace(/[^a-zA-Z0-9_-]/g, '');
  const timestamp = Date.now();
  const filename = `${cleanBase}_${timestamp}${ext}`;
  const targetPath = path.join(UPLOADS_DIR, filename);

  fs.writeFileSync(targetPath, fileBuffer);
  return `/uploads/${filename}`;
}
