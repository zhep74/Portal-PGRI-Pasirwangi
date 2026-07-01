import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import bcryptjs from 'bcryptjs';
import { createServer as createViteServer } from 'vite';
import { 
  getDatabase, saveDatabase, updateDatabase, saveBase64File,
  initSupabase, testSupabaseConnection, forceSyncSupabase
} from './server/db';

const app = express();
const PORT = 3000;

// Middleware for large JSON payloads (crucial for base64 file uploads)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Simple Auth Token validation middleware for protected API endpoints
function validateAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization;
  if (token === 'Bearer admin-secret-token') {
    next();
  } else {
    res.status(401).json({ message: 'Unauthorized. Silakan login kembali.' });
  }
}

// ==================== AUTH API ====================

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan Password wajib diisi!' });
  }

  const db = getDatabase();
  const user = db.users.find(u => u.username === username);

  if (!user) {
    return res.status(401).json({ message: 'Username atau Password salah!' });
  }

  const isValidPassword = bcryptjs.compareSync(password, user.passwordHash);
  if (!isValidPassword) {
    return res.status(401).json({ message: 'Username atau Password salah!' });
  }

  // Return a mock token for frontend session management
  res.json({ token: 'admin-secret-token', username: user.username });
});

app.get('/api/auth/me', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const user = db.users[0];
  res.json({ username: user ? user.username : 'adminpgri' });
});

app.put('/api/auth/update', validateAuth, (req: Request, res: Response) => {
  const { username, currentPassword, newPassword } = req.body;
  if (!username) {
    return res.status(400).json({ message: 'Username tidak boleh kosong!' });
  }

  const db = getDatabase();
  const user = db.users[0];
  if (!user) {
    return res.status(404).json({ message: 'User tidak ditemukan!' });
  }

  // If password change is requested
  if (currentPassword || newPassword) {
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Password saat ini dan password baru harus diisi untuk mengubah password.' });
    }
    const isValidPassword = bcryptjs.compareSync(currentPassword, user.passwordHash);
    if (!isValidPassword) {
      return res.status(400).json({ message: 'Password saat ini salah!' });
    }
    user.passwordHash = bcryptjs.hashSync(newPassword, 10);
  }

  user.username = username;
  saveDatabase();

  res.json({ message: 'Kredensial berhasil diperbarui!', username: user.username });
});

// ==================== FILE UPLOAD API ====================

app.post('/api/upload', validateAuth, (req: Request, res: Response) => {
  try {
    const { base64Data, originalName } = req.body;
    if (!base64Data || !originalName) {
      return res.status(400).json({ message: 'Format data upload tidak valid!' });
    }
    const fileUrl = saveBase64File(base64Data, originalName);
    res.json({ url: fileUrl });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Gagal mengupload file.' });
  }
});

// ==================== SUPABASE STATUS API ====================

app.get('/api/supabase/status', async (req: Request, res: Response) => {
  const result = await testSupabaseConnection();
  
  const sqlSetup = `-- 1. Buat tabel utama jika belum ada
create table if not exists site_data (
  id text primary key,
  data jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Nonaktifkan RLS secara eksplisit agar bisa diakses oleh public API key Anda
alter table site_data disable row level security;

-- 3. JIKA RLS diaktifkan kembali oleh sistem Supabase secara otomatis,
--    buat kebijakan akses penuh (SELECT, INSERT, UPDATE, DELETE) untuk publik/anon
drop policy if exists "Allow public access" on site_data;
create policy "Allow public access" on site_data
  for all
  using (true)
  with check (true);`;

  res.json({
    url: process.env.SUPABASE_URL || 'https://bnyupwioepgpbualvtkr.supabase.co',
    configured: true,
    connected: result.connected,
    error: result.error,
    sql: sqlSetup
  });
});

app.post('/api/supabase/sync', validateAuth, async (req: Request, res: Response) => {
  console.log('[Supabase Sync Triggered] Memulai sinkronisasi manual data situs...');
  const result = await forceSyncSupabase();
  if (result.success) {
    res.json({ success: true, message: 'Semua data situs berhasil disinkronkan ke cloud Supabase!' });
  } else {
    res.status(500).json({ success: false, error: result.error || 'Terjadi kesalahan saat menyelaraskan data.' });
  }
});

// ==================== DASHBOARD STATS API ====================

app.get('/api/dashboard/stats', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  res.json({
    newsCount: db.news.length,
    agendaCount: db.agendas.length,
    galleryCount: db.galleries.length,
    downloadCount: db.downloads.length,
    pengurusCount: db.pengurus.length,
    visitorCount: 1543 // realistic static dummy
  });
});

// ==================== SLIDERS API ====================

app.get('/api/sliders', (req: Request, res: Response) => {
  res.json(getDatabase().sliders);
});

app.post('/api/sliders', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const newSlider = {
    id: 'slider_' + Date.now(),
    title: req.body.title || '',
    subtitle: req.body.subtitle || '',
    image: req.body.image || '/uploads/banner1.png',
    link: req.body.link || '',
    active: req.body.active !== undefined ? req.body.active : true
  };
  db.sliders.push(newSlider);
  saveDatabase();
  res.status(201).json(newSlider);
});

app.put('/api/sliders/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const index = db.sliders.findIndex(s => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Slider tidak ditemukan' });
  
  db.sliders[index] = {
    ...db.sliders[index],
    title: req.body.title !== undefined ? req.body.title : db.sliders[index].title,
    subtitle: req.body.subtitle !== undefined ? req.body.subtitle : db.sliders[index].subtitle,
    image: req.body.image !== undefined ? req.body.image : db.sliders[index].image,
    link: req.body.link !== undefined ? req.body.link : db.sliders[index].link,
    active: req.body.active !== undefined ? req.body.active : db.sliders[index].active
  };
  saveDatabase();
  res.json(db.sliders[index]);
});

app.delete('/api/sliders/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  db.sliders = db.sliders.filter(s => s.id !== req.params.id);
  saveDatabase();
  res.json({ success: true, message: 'Slider berhasil dihapus' });
});

// ==================== PROFILE API ====================

app.get('/api/profile', (req: Request, res: Response) => {
  res.json(getDatabase().profiles);
});

app.put('/api/profile', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  db.profiles = {
    ...db.profiles,
    history: req.body.history || db.profiles.history,
    welcomeMessage: req.body.welcomeMessage || db.profiles.welcomeMessage,
    welcomeImage: req.body.welcomeImage || db.profiles.welcomeImage,
    welcomeName: req.body.welcomeName || db.profiles.welcomeName,
    welcomeRole: req.body.welcomeRole || db.profiles.welcomeRole,
    vision: req.body.vision || db.profiles.vision,
    mission: Array.isArray(req.body.mission) ? req.body.mission : db.profiles.mission
  };
  saveDatabase();
  res.json(db.profiles);
});

// ==================== CATEGORIES API ====================

app.get('/api/categories', (req: Request, res: Response) => {
  res.json(getDatabase().categories);
});

app.post('/api/categories', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const name = req.body.name || '';
  const newCat = {
    id: 'cat_' + Date.now(),
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  };
  db.categories.push(newCat);
  saveDatabase();
  res.status(201).json(newCat);
});

app.put('/api/categories/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const index = db.categories.findIndex(c => c.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Kategori tidak ditemukan' });
  
  const name = req.body.name || db.categories[index].name;
  db.categories[index] = {
    ...db.categories[index],
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  };
  saveDatabase();
  res.json(db.categories[index]);
});

app.delete('/api/categories/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  db.categories = db.categories.filter(c => c.id !== req.params.id);
  saveDatabase();
  res.json({ success: true, message: 'Kategori berhasil dihapus' });
});

// ==================== NEWS API ====================

app.get('/api/news', (req: Request, res: Response) => {
  res.json(getDatabase().news);
});

app.post('/api/news', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const newNews = {
    id: 'news_' + Date.now(),
    title: req.body.title || 'Judul Berita',
    image: req.body.image || '/uploads/news1.png',
    content: req.body.content || '',
    categoryId: req.body.categoryId || 'cat-1',
    createdAt: new Date().toISOString(),
    dateStr: new Date().toISOString().split('T')[0]
  };
  db.news.push(newNews);
  saveDatabase();
  res.status(201).json(newNews);
});

app.put('/api/news/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const index = db.news.findIndex(n => n.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Berita tidak ditemukan' });
  
  db.news[index] = {
    ...db.news[index],
    title: req.body.title !== undefined ? req.body.title : db.news[index].title,
    image: req.body.image !== undefined ? req.body.image : db.news[index].image,
    content: req.body.content !== undefined ? req.body.content : db.news[index].content,
    categoryId: req.body.categoryId !== undefined ? req.body.categoryId : db.news[index].categoryId
  };
  saveDatabase();
  res.json(db.news[index]);
});

app.delete('/api/news/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  db.news = db.news.filter(n => n.id !== req.params.id);
  saveDatabase();
  res.json({ success: true, message: 'Berita berhasil dihapus' });
});

// ==================== PENGURUS API ====================

app.get('/api/pengurus', (req: Request, res: Response) => {
  res.json(getDatabase().pengurus);
});

app.post('/api/pengurus', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const newP = {
    id: 'pengurus_' + Date.now(),
    name: req.body.name || '',
    role: req.body.role || '',
    period: req.body.period || '2025 - 2030',
    image: req.body.image || '/uploads/pengurus1.png'
  };
  db.pengurus.push(newP);
  saveDatabase();
  res.status(201).json(newP);
});

app.put('/api/pengurus/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const index = db.pengurus.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Pengurus tidak ditemukan' });
  
  db.pengurus[index] = {
    ...db.pengurus[index],
    name: req.body.name !== undefined ? req.body.name : db.pengurus[index].name,
    role: req.body.role !== undefined ? req.body.role : db.pengurus[index].role,
    period: req.body.period !== undefined ? req.body.period : db.pengurus[index].period,
    image: req.body.image !== undefined ? req.body.image : db.pengurus[index].image
  };
  saveDatabase();
  res.json(db.pengurus[index]);
});

app.delete('/api/pengurus/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  db.pengurus = db.pengurus.filter(p => p.id !== req.params.id);
  saveDatabase();
  res.json({ success: true, message: 'Pengurus berhasil dihapus' });
});

// ==================== GALLERIES API ====================

app.get('/api/galleries', (req: Request, res: Response) => {
  res.json(getDatabase().galleries);
});

app.post('/api/galleries', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const newGal = {
    id: 'gal_' + Date.now(),
    type: req.body.type || 'photo',
    name: req.body.name || '',
    url: req.body.url || '',
    album: req.body.album || 'Umum'
  };
  db.galleries.push(newGal);
  saveDatabase();
  res.status(201).json(newGal);
});

app.put('/api/galleries/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const index = db.galleries.findIndex(g => g.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Galeri tidak ditemukan' });
  
  db.galleries[index] = {
    ...db.galleries[index],
    type: req.body.type !== undefined ? req.body.type : db.galleries[index].type,
    name: req.body.name !== undefined ? req.body.name : db.galleries[index].name,
    url: req.body.url !== undefined ? req.body.url : db.galleries[index].url,
    album: req.body.album !== undefined ? req.body.album : db.galleries[index].album
  };
  saveDatabase();
  res.json(db.galleries[index]);
});

app.delete('/api/galleries/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  db.galleries = db.galleries.filter(g => g.id !== req.params.id);
  saveDatabase();
  res.json({ success: true, message: 'Galeri berhasil dihapus' });
});

// ==================== AGENDAS API ====================

app.get('/api/agendas', (req: Request, res: Response) => {
  res.json(getDatabase().agendas);
});

app.post('/api/agendas', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const newAgenda = {
    id: 'agenda_' + Date.now(),
    title: req.body.title || '',
    date: req.body.date || '',
    time: req.body.time || '',
    location: req.body.location || '',
    description: req.body.description || ''
  };
  db.agendas.push(newAgenda);
  saveDatabase();
  res.status(201).json(newAgenda);
});

app.put('/api/agendas/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const index = db.agendas.findIndex(a => a.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Agenda tidak ditemukan' });
  
  db.agendas[index] = {
    ...db.agendas[index],
    title: req.body.title !== undefined ? req.body.title : db.agendas[index].title,
    date: req.body.date !== undefined ? req.body.date : db.agendas[index].date,
    time: req.body.time !== undefined ? req.body.time : db.agendas[index].time,
    location: req.body.location !== undefined ? req.body.location : db.agendas[index].location,
    description: req.body.description !== undefined ? req.body.description : db.agendas[index].description
  };
  saveDatabase();
  res.json(db.agendas[index]);
});

app.delete('/api/agendas/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  db.agendas = db.agendas.filter(a => a.id !== req.params.id);
  saveDatabase();
  res.json({ success: true, message: 'Agenda berhasil dihapus' });
});

// ==================== DOWNLOADS API ====================

app.get('/api/downloads', (req: Request, res: Response) => {
  res.json(getDatabase().downloads);
});

app.post('/api/downloads', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const newDl = {
    id: 'dl_' + Date.now(),
    title: req.body.title || '',
    fileType: req.body.fileType || 'PDF',
    url: req.body.url || '',
    size: req.body.size || '100 KB',
    date: new Date().toISOString().split('T')[0]
  };
  db.downloads.push(newDl);
  saveDatabase();
  res.status(201).json(newDl);
});

app.put('/api/downloads/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const index = db.downloads.findIndex(d => d.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'File tidak ditemukan' });
  
  db.downloads[index] = {
    ...db.downloads[index],
    title: req.body.title !== undefined ? req.body.title : db.downloads[index].title,
    fileType: req.body.fileType !== undefined ? req.body.fileType : db.downloads[index].fileType,
    url: req.body.url !== undefined ? req.body.url : db.downloads[index].url,
    size: req.body.size !== undefined ? req.body.size : db.downloads[index].size
  };
  saveDatabase();
  res.json(db.downloads[index]);
});

app.delete('/api/downloads/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  db.downloads = db.downloads.filter(d => d.id !== req.params.id);
  saveDatabase();
  res.json({ success: true, message: 'File berhasil dihapus' });
});

// ==================== CONTACTS API ====================

app.get('/api/contacts', validateAuth, (req: Request, res: Response) => {
  res.json(getDatabase().contacts);
});

app.post('/api/contacts', (req: Request, res: Response) => {
  const db = getDatabase();
  const newMsg = {
    id: 'msg_' + Date.now(),
    name: req.body.name || 'Anonim',
    email: req.body.email || '',
    subject: req.body.subject || 'Hubungi Kami',
    message: req.body.message || '',
    date: new Date().toISOString().replace('T', ' ').substring(0, 19)
  };
  db.contacts.push(newMsg);
  saveDatabase();
  res.status(201).json(newMsg);
});

app.delete('/api/contacts/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  db.contacts = db.contacts.filter(c => c.id !== req.params.id);
  saveDatabase();
  res.json({ success: true, message: 'Pesan berhasil dihapus' });
});

// ==================== SETTINGS API ====================

app.get('/api/settings', (req: Request, res: Response) => {
  res.json(getDatabase().settings);
});

app.put('/api/settings', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  db.settings = {
    ...db.settings,
    siteName: req.body.siteName !== undefined ? req.body.siteName : db.settings.siteName,
    logo: req.body.logo !== undefined ? req.body.logo : db.settings.logo,
    favicon: req.body.favicon !== undefined ? req.body.favicon : db.settings.favicon,
    address: req.body.address !== undefined ? req.body.address : db.settings.address,
    email: req.body.email !== undefined ? req.body.email : db.settings.email,
    phone: req.body.phone !== undefined ? req.body.phone : db.settings.phone,
    whatsapp: req.body.whatsapp !== undefined ? req.body.whatsapp : db.settings.whatsapp,
    facebook: req.body.facebook !== undefined ? req.body.facebook : db.settings.facebook,
    instagram: req.body.instagram !== undefined ? req.body.instagram : db.settings.instagram,
    youtube: req.body.youtube !== undefined ? req.body.youtube : db.settings.youtube,
    footer: req.body.footer !== undefined ? req.body.footer : db.settings.footer,
    copyright: req.body.copyright !== undefined ? req.body.copyright : db.settings.copyright,
    seoTitle: req.body.seoTitle !== undefined ? req.body.seoTitle : db.settings.seoTitle,
    seoDescription: req.body.seoDescription !== undefined ? req.body.seoDescription : db.settings.seoDescription,
    metaKeywords: req.body.metaKeywords !== undefined ? req.body.metaKeywords : db.settings.metaKeywords,
    navbarColor: req.body.navbarColor !== undefined ? req.body.navbarColor : db.settings.navbarColor
  };
  saveDatabase();
  res.json(db.settings);
});

// ==================== ANGGOTA (MEMBERS) API ====================

app.get('/api/anggota', (req: Request, res: Response) => {
  const db = getDatabase();
  res.json(db.anggota || []);
});

app.post('/api/anggota', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const { nama, nip, nik, npa, sekolah, status, fotoKta, kepegawaian } = req.body;
  
  if (!nama || !sekolah || !status || !kepegawaian) {
    return res.status(400).json({ message: 'Nama, Sekolah, Status, dan Jenis Kepegawaian wajib diisi!' });
  }

  const newAnggota = {
    id: 'anggota_' + Date.now(),
    nama,
    nip: nip || '',
    nik: nik || '',
    npa: npa || '',
    sekolah,
    status: status || 'Aktif',
    fotoKta: fotoKta || '',
    kepegawaian: kepegawaian || 'PNS'
  };

  if (!db.anggota) db.anggota = [];
  db.anggota.push(newAnggota);
  saveDatabase();
  res.status(201).json(newAnggota);
});

app.put('/api/anggota/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  const index = db.anggota.findIndex(a => a.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'Anggota tidak ditemukan!' });
  }

  const { nama, nip, nik, npa, sekolah, status, fotoKta, kepegawaian } = req.body;

  db.anggota[index] = {
    ...db.anggota[index],
    nama: nama !== undefined ? nama : db.anggota[index].nama,
    nip: nip !== undefined ? nip : db.anggota[index].nip,
    nik: nik !== undefined ? nik : db.anggota[index].nik,
    npa: npa !== undefined ? npa : db.anggota[index].npa,
    sekolah: sekolah !== undefined ? sekolah : db.anggota[index].sekolah,
    status: status !== undefined ? status : db.anggota[index].status,
    fotoKta: fotoKta !== undefined ? fotoKta : db.anggota[index].fotoKta,
    kepegawaian: kepegawaian !== undefined ? kepegawaian : db.anggota[index].kepegawaian
  };

  saveDatabase();
  res.json(db.anggota[index]);
});

app.delete('/api/anggota/:id', validateAuth, (req: Request, res: Response) => {
  const db = getDatabase();
  db.anggota = (db.anggota || []).filter(a => a.id !== req.params.id);
  saveDatabase();
  res.json({ success: true, message: 'Data anggota berhasil dihapus!' });
});

// ==================== VITE INTERACTION MIDDLEWARE ====================

async function startServer() {
  // Inisialisasi koneksi dan data dari Supabase
  await initSupabase();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
