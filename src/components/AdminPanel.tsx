import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import { AdminCalendar } from './AdminCalendar';
import { 
  LayoutDashboard, Globe, Image as ImageIcon, Users, BookOpen, 
  FolderTree, Video, Calendar, Download as DlIcon, MessageSquare, 
  Settings, LogOut, Plus, Trash2, Edit2, Check, X, Upload, Palette,
  Printer
} from 'lucide-react';
import { 
  Slider, Profile, News, Category, Gallery, Agenda, Download, Setting, DashboardStats, Pengurus, Contact, Anggota 
} from '../types';

interface AdminPanelProps {
  token: string;
  onLogout: () => void;
}

type AdminMenu = 
  | 'dashboard' 
  | 'anggota'
  | 'profile' 
  | 'sliders' 
  | 'pengurus' 
  | 'news' 
  | 'categories' 
  | 'galleries' 
  | 'agendas' 
  | 'downloads' 
  | 'contacts' 
  | 'settings';

export default function AdminPanel({ token, onLogout }: AdminPanelProps) {
  // Navigation State
  const [activeMenu, setActiveMenu] = useState<AdminMenu>('dashboard');
  const [adminNavColor, setAdminNavColor] = useState('slate'); // Admin navbar color mode selection

  // Data States
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [pengurus, setPengurus] = useState<Pengurus[]>([]);
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [downloads, setDownloads] = useState<Download[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [settings, setSettings] = useState<Setting | null>(null);
  const [anggotaList, setAnggotaList] = useState<Anggota[]>([]);
  const [supabaseStatus, setSupabaseStatus] = useState<{ url: string; configured: boolean; connected: boolean; error: string | null; sql: string } | null>(null);
  const [isSyncingSupabase, setIsSyncingSupabase] = useState(false);

  const handleSyncSupabase = async () => {
    setIsSyncingSupabase(true);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/supabase/sync', {
        method: 'POST',
        headers
      });
      
      const data = await res.json();
      if (res.ok && data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Sinkronisasi Berhasil!',
          text: 'Semua data hasil inputan di situs web (termasuk database anggota, berita, profil, dll) berhasil disimpan dan disinkronkan ke Supabase Anda!',
          confirmButtonColor: '#10B981'
        });
        // Refresh status
        const sRes = await fetch('/api/supabase/status');
        const sData = await sRes.json();
        setSupabaseStatus(sData);
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Sinkronisasi Gagal',
          html: `<div class="text-left font-sans space-y-3">
            <p class="text-sm">Gagal mengunggah data ke Supabase Anda. Kemungkinan penyebab:</p>
            <ul class="list-disc list-inside text-xs text-slate-600 space-y-1">
              <li>Tabel <code>site_data</code> belum dibuat di database Supabase Anda.</li>
              <li>Kebijakan RLS (Row Level Security) memblokir akses tulis.</li>
            </ul>
            <p class="text-xs text-slate-500 font-semibold mt-3">Detail Error: <code class="text-red-500 font-mono">${data.error || 'Unknown error'}</code></p>
            <p class="text-xs text-blue-600 font-bold mt-2">Solusi: Silakan klik tombol "Lakukan Setup Sekarang" untuk melihat petunjuk dan kode SQL untuk membuat tabel tersebut.</p>
          </div>`,
          confirmButtonColor: '#2563EB'
        });
      }
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Kesalahan Jaringan',
        text: err.message || String(err),
        confirmButtonColor: '#EF4444'
      });
    } finally {
      setIsSyncingSupabase(false);
    }
  };

  // Editing Forms / Form states
  const [anggotaForm, setAnggotaForm] = useState<Partial<Anggota>>({
    nama: '',
    nip: '',
    nik: '',
    npa: '',
    sekolah: '',
    status: 'Aktif',
    fotoKta: '',
    kepegawaian: 'PNS'
  });
  const [editingAnggotaId, setEditingAnggotaId] = useState<string | null>(null);
  const [searchAnggota, setSearchAnggota] = useState('');
  const [currentAnggotaPage, setCurrentAnggotaPage] = useState(1);
  const [selectedKtaImage, setSelectedKtaImage] = useState<string | null>(null);
  const [sliderForm, setSliderForm] = useState<Partial<Slider>>({ title: '', subtitle: '', image: '', link: '', active: true });
  const [editingSliderId, setEditingSliderId] = useState<string | null>(null);

  const [profileForm, setProfileForm] = useState<Partial<Profile>>({ history: '', welcomeMessage: '', welcomeImage: '', welcomeName: '', welcomeRole: '', vision: '', mission: [] });
  const [newMissionItem, setNewMissionItem] = useState('');

  const [categoryForm, setCategoryForm] = useState<Partial<Category>>({ name: '' });
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  const [newsForm, setNewsForm] = useState<Partial<News>>({ title: '', image: '', content: '', categoryId: '' });
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);

  const [pengurusForm, setPengurusForm] = useState<Partial<Pengurus>>({ name: '', role: '', period: '2025 - 2030', image: '' });
  const [editingPengurusId, setEditingPengurusId] = useState<string | null>(null);

  const [galleryForm, setGalleryForm] = useState<Partial<Gallery>>({ type: 'photo', name: '', url: '', album: 'Umum' });
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);

  const [agendaForm, setAgendaForm] = useState<Partial<Agenda>>({ title: '', date: '', time: '', location: '', description: '' });
  const [editingAgendaId, setEditingAgendaId] = useState<string | null>(null);

  const [downloadForm, setDownloadForm] = useState<Partial<Download>>({ title: '', fileType: 'PDF', url: '', size: '' });
  const [editingDownloadId, setEditingDownloadId] = useState<string | null>(null);

  const [settingsForm, setSettingsForm] = useState<Partial<Setting>>({});

  const [credForm, setCredForm] = useState({
    username: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    fetchData();
  }, [activeMenu]);

  const fetchData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // Load settings initially for logo display if not loaded yet
      if (!settings) {
        try {
          const res = await fetch('/api/settings');
          const sData = await res.json();
          setSettings(sData);
          setSettingsForm(sData);
        } catch (err) {
          console.error('Failed to load initial settings:', err);
        }
      }

      if (activeMenu === 'dashboard') {
        const [res, aRes, sRes] = await Promise.all([
          fetch('/api/dashboard/stats', { headers }),
          fetch('/api/anggota'),
          fetch('/api/supabase/status')
        ]);
        setStats(await res.json());
        setAnggotaList(await aRes.json());
        try {
          const sData = await sRes.json();
          setSupabaseStatus(sData);
        } catch (err) {
          console.error('Failed to load Supabase status:', err);
        }
      } else if (activeMenu === 'anggota') {
        const res = await fetch('/api/anggota');
        setAnggotaList(await res.json());
      } else if (activeMenu === 'sliders') {
        const res = await fetch('/api/sliders');
        setSliders(await res.json());
      } else if (activeMenu === 'profile') {
        const res = await fetch('/api/profile');
        const pData = await res.json();
        setProfile(pData);
        setProfileForm(pData);
      } else if (activeMenu === 'categories') {
        const res = await fetch('/api/categories');
        setCategories(await res.json());
      } else if (activeMenu === 'news') {
        const [newsRes, catRes] = await Promise.all([
          fetch('/api/news'),
          fetch('/api/categories')
        ]);
        setNews(await newsRes.json());
        setCategories(await catRes.json());
      } else if (activeMenu === 'pengurus') {
        const res = await fetch('/api/pengurus');
        setPengurus(await res.json());
      } else if (activeMenu === 'galleries') {
        const res = await fetch('/api/galleries');
        setGalleries(await res.json());
      } else if (activeMenu === 'agendas') {
        const res = await fetch('/api/agendas');
        setAgendas(await res.json());
      } else if (activeMenu === 'downloads') {
        const res = await fetch('/api/downloads');
        setDownloads(await res.json());
      } else if (activeMenu === 'contacts') {
        const res = await fetch('/api/contacts', { headers });
        setContacts(await res.json());
      } else if (activeMenu === 'settings') {
        const res = await fetch('/api/settings');
        const sData = await res.json();
        setSettings(sData);
        setSettingsForm(sData);
        
        // Fetch current logged-in username
        try {
          const userRes = await fetch('/api/auth/me', { headers });
          if (userRes.ok) {
            const userData = await userRes.json();
            setCredForm(prev => ({
              ...prev,
              username: userData.username || '',
              currentPassword: '',
              newPassword: '',
              confirmPassword: ''
            }));
          }
        } catch (err) {
          console.error('Failed to load user info:', err);
        }
      }
    } catch (error) {
      console.error('Error fetching CMS data:', error);
    }
  };

  // Generic File Upload Base64 handler
  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    allowedTypes: string[],
    maxSizeMB: number,
    onUploadSuccess: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > maxSizeMB * 1024 * 1024) {
      Swal.fire('File Terlalu Besar', `Maksimal ukuran file adalah ${maxSizeMB} MB.`, 'error');
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!allowedTypes.includes(ext)) {
      Swal.fire('Format Salah', `Hanya mendukung: ${allowedTypes.join(', ')}`, 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ base64Data, originalName: file.name })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Upload gagal');
        
        onUploadSuccess(data.url);
        Swal.fire('Unggah Berhasil', `File "${file.name}" berhasil diunggah ke server!`, 'success');
      } catch (err: any) {
        Swal.fire('Unggah Gagal', err.message || 'Gagal mengupload file ke server.', 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  // Slider Submit (Create or Update)
  const handleSliderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sliderForm.title) {
      Swal.fire('Validasi Gagal', 'Judul banner wajib diisi!', 'warning');
      return;
    }

    const url = editingSliderId ? `/api/sliders/${editingSliderId}` : '/api/sliders';
    const method = editingSliderId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(sliderForm)
      });

      if (!res.ok) throw new Error('Gagal menyimpan slider');

      Swal.fire('Berhasil', 'Banner slider berhasil disimpan!', 'success');
      setSliderForm({ title: '', subtitle: '', image: '', link: '', active: true });
      setEditingSliderId(null);
      fetchData();
    } catch (err: any) {
      Swal.fire('Gagal', err.message, 'error');
    }
  };

  // Slider Delete
  const handleSliderDelete = async (id: string) => {
    const confirm = await Swal.fire({
      title: 'Hapus Banner?',
      text: 'Banner ini tidak dapat dikembalikan lagi.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#475569',
      confirmButtonText: 'Ya, Hapus!'
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await fetch(`/api/sliders/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Gagal menghapus slider');
      Swal.fire('Terhapus', 'Banner berhasil dihapus.', 'success');
      fetchData();
    } catch (err: any) {
      Swal.fire('Gagal', err.message, 'error');
    }
  };

  // Profile Submit
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileForm)
      });
      if (!res.ok) throw new Error('Gagal menyimpan profil');
      Swal.fire('Berhasil', 'Profil PGRI Pasirwangi berhasil diperbarui!', 'success');
      fetchData();
    } catch (err: any) {
      Swal.fire('Gagal', err.message, 'error');
    }
  };

  // Category Submit
  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name) return;

    const url = editingCategoryId ? `/api/categories/${editingCategoryId}` : '/api/categories';
    const method = editingCategoryId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(categoryForm)
      });
      if (!res.ok) throw new Error('Gagal menyimpan kategori');
      Swal.fire('Berhasil', 'Kategori berita berhasil disimpan!', 'success');
      setCategoryForm({ name: '' });
      setEditingCategoryId(null);
      fetchData();
    } catch (err: any) {
      Swal.fire('Gagal', err.message, 'error');
    }
  };

  // Category Delete
  const handleCategoryDelete = async (id: string) => {
    const confirm = await Swal.fire({
      title: 'Hapus Kategori?',
      text: 'Semua berita terkait mungkin kehilangan kategorinya.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Hapus'
    });
    if (!confirm.isConfirmed) return;

    try {
      await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      Swal.fire('Gagal', 'Gagal menghapus kategori', 'error');
    }
  };

  // News Submit
  const handleNewsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsForm.title || !newsForm.content || !newsForm.categoryId) {
      Swal.fire('Belum Lengkap', 'Judul, Kategori, dan Isi Berita wajib diisi!', 'warning');
      return;
    }

    const url = editingNewsId ? `/api/news/${editingNewsId}` : '/api/news';
    const method = editingNewsId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newsForm)
      });
      if (!res.ok) throw new Error('Gagal menyimpan berita');
      Swal.fire('Berhasil', 'Berita berhasil diterbitkan!', 'success');
      setNewsForm({ title: '', image: '', content: '', categoryId: '' });
      setEditingNewsId(null);
      fetchData();
    } catch (err: any) {
      Swal.fire('Gagal', err.message, 'error');
    }
  };

  // News Delete
  const handleNewsDelete = async (id: string) => {
    const confirm = await Swal.fire({
      title: 'Hapus Berita?',
      text: 'Tindakan ini permanen.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626'
    });
    if (!confirm.isConfirmed) return;

    try {
      await fetch(`/api/news/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      Swal.fire('Gagal', 'Gagal menghapus berita', 'error');
    }
  };

  // Pengurus Submit
  const handlePengurusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pengurusForm.name || !pengurusForm.role) {
      Swal.fire('Form Tidak Valid', 'Nama dan Jabatan pengurus wajib diisi!', 'warning');
      return;
    }

    const url = editingPengurusId ? `/api/pengurus/${editingPengurusId}` : '/api/pengurus';
    const method = editingPengurusId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(pengurusForm)
      });
      if (!res.ok) throw new Error('Gagal menyimpan pengurus');
      Swal.fire('Berhasil', 'Data anggota kepengurusan disimpan!', 'success');
      setPengurusForm({ name: '', role: '', period: '2025 - 2030', image: '' });
      setEditingPengurusId(null);
      fetchData();
    } catch (err: any) {
      Swal.fire('Gagal', err.message, 'error');
    }
  };

  // Pengurus Delete
  const handlePengurusDelete = async (id: string) => {
    const confirm = await Swal.fire({
      title: 'Hapus Pengurus?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626'
    });
    if (!confirm.isConfirmed) return;

    try {
      await fetch(`/api/pengurus/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      Swal.fire('Gagal', 'Gagal menghapus pengurus', 'error');
    }
  };

  // Gallery Submit
  const handleGallerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryForm.name || !galleryForm.url) {
      Swal.fire('Harap Isi', 'Nama media dan URL/Gambar wajib diisi!', 'warning');
      return;
    }

    const url = editingGalleryId ? `/api/galleries/${editingGalleryId}` : '/api/galleries';
    const method = editingGalleryId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(galleryForm)
      });
      if (!res.ok) throw new Error('Gagal menyimpan galeri');
      Swal.fire('Berhasil', 'Galeri berhasil disimpan!', 'success');
      setGalleryForm({ type: 'photo', name: '', url: '', album: 'Umum' });
      setEditingGalleryId(null);
      fetchData();
    } catch (err: any) {
      Swal.fire('Gagal', err.message, 'error');
    }
  };

  // Gallery Delete
  const handleGalleryDelete = async (id: string) => {
    const confirm = await Swal.fire({
      title: 'Hapus Galeri?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626'
    });
    if (!confirm.isConfirmed) return;

    try {
      await fetch(`/api/galleries/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      Swal.fire('Gagal', 'Gagal menghapus galeri', 'error');
    }
  };

  // Agenda Submit
  const handleAgendaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaForm.title || !agendaForm.date) {
      Swal.fire('Harap Isi', 'Nama Kegiatan dan Tanggal wajib diisi!', 'warning');
      return;
    }

    const url = editingAgendaId ? `/api/agendas/${editingAgendaId}` : '/api/agendas';
    const method = editingAgendaId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(agendaForm)
      });
      if (!res.ok) throw new Error('Gagal menyimpan agenda');
      Swal.fire('Berhasil', 'Agenda disimpan!', 'success');
      setAgendaForm({ title: '', date: '', time: '', location: '', description: '' });
      setEditingAgendaId(null);
      fetchData();
    } catch (err: any) {
      Swal.fire('Gagal', err.message, 'error');
    }
  };

  // Agenda Delete
  const handleAgendaDelete = async (id: string) => {
    const confirm = await Swal.fire({
      title: 'Hapus Agenda?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626'
    });
    if (!confirm.isConfirmed) return;

    try {
      await fetch(`/api/agendas/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      Swal.fire('Gagal', 'Gagal menghapus agenda', 'error');
    }
  };

  // Download Submit
  const handleDownloadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!downloadForm.title || !downloadForm.url) {
      Swal.fire('Harap Isi', 'Nama dokumen dan File wajib diisi!', 'warning');
      return;
    }

    const url = editingDownloadId ? `/api/downloads/${editingDownloadId}` : '/api/downloads';
    const method = editingDownloadId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(downloadForm)
      });
      if (!res.ok) throw new Error('Gagal menyimpan dokumen');
      Swal.fire('Berhasil', 'Dokumen berhasil disimpan!', 'success');
      setDownloadForm({ title: '', fileType: 'PDF', url: '', size: '' });
      setEditingDownloadId(null);
      fetchData();
    } catch (err: any) {
      Swal.fire('Gagal', err.message, 'error');
    }
  };

  // Download Delete
  const handleDownloadDelete = async (id: string) => {
    const confirm = await Swal.fire({
      title: 'Hapus Berkas?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626'
    });
    if (!confirm.isConfirmed) return;

    try {
      await fetch(`/api/downloads/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      Swal.fire('Gagal', 'Gagal menghapus dokumen', 'error');
    }
  };

  // Contact Message Delete
  const handleContactDelete = async (id: string) => {
    const confirm = await Swal.fire({
      title: 'Hapus Pesan?',
      text: 'Pesan akan dihapus dari data masuk.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626'
    });
    if (!confirm.isConfirmed) return;

    try {
      await fetch(`/api/contacts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      Swal.fire('Gagal', 'Gagal menghapus pesan', 'error');
    }
  };

  // Settings Save
  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settingsForm)
      });
      if (!res.ok) throw new Error('Gagal menyimpan pengaturan');
      Swal.fire('Berhasil', 'Pengaturan Website PGRI berhasil diperbarui!', 'success');
      fetchData();
    } catch (err: any) {
      Swal.fire('Gagal', err.message, 'error');
    }
  };

  // Update credentials
  const handleCredSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!credForm.username.trim()) {
      Swal.fire('Peringatan', 'Username tidak boleh kosong!', 'warning');
      return;
    }

    if (credForm.newPassword || credForm.currentPassword) {
      if (!credForm.currentPassword) {
        Swal.fire('Peringatan', 'Harap masukkan password saat ini!', 'warning');
        return;
      }
      if (!credForm.newPassword) {
        Swal.fire('Peringatan', 'Harap masukkan password baru!', 'warning');
        return;
      }
      if (credForm.newPassword !== credForm.confirmPassword) {
        Swal.fire('Error', 'Konfirmasi password baru tidak cocok!', 'error');
        return;
      }
    }

    try {
      const res = await fetch('/api/auth/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          username: credForm.username,
          currentPassword: credForm.currentPassword,
          newPassword: credForm.newPassword
        })
      });

      const data = await res.json();
      if (res.ok) {
        Swal.fire('Berhasil', 'Kredensial admin berhasil diperbarui!', 'success');
        setCredForm(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
        fetchData();
      } else {
        Swal.fire('Gagal', data.message || 'Gagal memperbarui kredensial.', 'error');
      }
    } catch (err: any) {
      console.error(err);
      Swal.fire('Gagal', 'Terjadi kesalahan sistem.', 'error');
    }
  };

  // ==================== ANGGOTA HELPERS & ACTIONS ====================

  const handleAnggotaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!anggotaForm.nama?.trim()) {
      Swal.fire('Peringatan', 'Nama wajib diisi!', 'warning');
      return;
    }
    if (!anggotaForm.sekolah?.trim()) {
      Swal.fire('Peringatan', 'Sekolah wajib diisi!', 'warning');
      return;
    }

    const payload = {
      nama: anggotaForm.nama,
      nip: anggotaForm.nip || '',
      nik: anggotaForm.nik || '',
      npa: anggotaForm.npa || '',
      sekolah: anggotaForm.sekolah,
      status: anggotaForm.status || 'Aktif',
      kepegawaian: anggotaForm.kepegawaian || 'PNS',
      fotoKta: anggotaForm.status === 'Aktif' ? (anggotaForm.fotoKta || '') : ''
    };

    try {
      const url = editingAnggotaId ? `/api/anggota/${editingAnggotaId}` : '/api/anggota';
      const method = editingAnggotaId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        Swal.fire('Berhasil', editingAnggotaId ? 'Data anggota berhasil diperbarui!' : 'Data anggota berhasil ditambahkan!', 'success');
        setAnggotaForm({
          nama: '',
          nip: '',
          nik: '',
          npa: '',
          sekolah: '',
          status: 'Aktif',
          fotoKta: '',
          kepegawaian: 'PNS'
        });
        setEditingAnggotaId(null);
        fetchData();
      } else {
        const errData = await res.json();
        Swal.fire('Gagal', errData.message || 'Gagal menyimpan data.', 'error');
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'Terjadi kesalahan sistem.', 'error');
    }
  };

  const handleEditAnggota = (a: Anggota) => {
    setAnggotaForm({
      nama: a.nama,
      nip: a.nip,
      nik: a.nik,
      npa: a.npa,
      sekolah: a.sekolah,
      status: a.status,
      fotoKta: a.fotoKta || '',
      kepegawaian: a.kepegawaian
    });
    setEditingAnggotaId(a.id);
    
    // Scroll smoothly to form section
    const el = document.getElementById('anggota-form-card');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDeleteAnggota = async (id: string) => {
    const result = await Swal.fire({
      title: 'Apakah Anda Yakin?',
      text: 'Data anggota ini akan dihapus secara permanen!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#EF4444'
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`/api/anggota/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          Swal.fire('Dihapus', 'Data anggota telah berhasil dihapus.', 'success');
          fetchData();
        } else {
          Swal.fire('Gagal', 'Gagal menghapus data.', 'error');
        }
      } catch (err) {
        console.error(err);
        Swal.fire('Error', 'Terjadi kesalahan sistem.', 'error');
      }
    }
  };

  const handleExportExcel = () => {
    if (anggotaList.length === 0) {
      Swal.fire('Info', 'Tidak ada data anggota untuk diexport!', 'info');
      return;
    }

    const dataToExport = anggotaList.map((a, i) => ({
      'No': i + 1,
      'Nama': a.nama,
      'NIP': a.nip || '-',
      'NIK': a.nik || '-',
      'NPA': a.npa || '-',
      'Sekolah': a.sekolah,
      'Kepegawaian': a.kepegawaian,
      'Status': a.status,
      'KTA': a.fotoKta ? 'Ada Foto' : 'Tidak Ada Foto'
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Anggota');
    XLSX.writeFile(workbook, `REKAPITULASI_DATA_ANGGOTA_PGRI.xlsx`);
    Swal.fire('Berhasil', 'Data anggota berhasil diexport ke file Excel!', 'success');
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'Nama': 'Ahmad Fauzi, S.Pd',
        'NIP': '198503122010011002',
        'NIK': '3205123456780001',
        'NPA': '1015020034',
        'Sekolah': 'SDN 1 Pasirwangi',
        'Kepegawaian': 'PNS',
        'Status': 'Aktif'
      },
      {
        'Nama': 'Siti Maryam, S.Pd',
        'NIP': '199208152023212003',
        'NIK': '3205123456780002',
        'NPA': '1015020035',
        'Sekolah': 'SMPN 1 Pasirwangi',
        'Kepegawaian': 'PPPK',
        'Status': 'Aktif'
      },
      {
        'Nama': 'Budi Santoso',
        'NIP': '-',
        'NIK': '3205123456780003',
        'NPA': '-',
        'Sekolah': 'SDN 2 Pasirwangi',
        'Kepegawaian': 'Non-ASN / Honorer',
        'Status': 'Tidak Aktif'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template Import');
    XLSX.writeFile(workbook, `TEMPLATE_IMPORT_ANGGOTA_PGRI.xlsx`);
    Swal.fire('Berhasil', 'Template Excel berhasil didownload! Gunakan file ini untuk mengisi data.', 'success');
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const data = evt.target?.result;
        if (!data) return;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

        if (jsonData.length === 0) {
          Swal.fire('Error', 'File Excel kosong atau tidak memiliki data!', 'error');
          return;
        }

        Swal.fire({
          title: 'Mengimport Data...',
          text: `Harap tunggu, sedang memproses ${jsonData.length} data anggota...`,
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        let successCount = 0;
        let errorCount = 0;

        for (const row of jsonData) {
          const nama = row['Nama'] || row['nama'];
          const sekolah = row['Sekolah'] || row['sekolah'] || row['Sekolah Asal'] || row['Nama Sekolah'];
          const kepegawaianStr = row['Kepegawaian'] || row['kepegawaian'] || row['Status Kepegawaian'] || 'PNS';
          const statusStr = row['Status'] || row['status'] || 'Aktif';
          
          if (!nama || !sekolah) {
            errorCount++;
            continue;
          }

          let kepegawaian: 'PNS' | 'PPPK' | 'Non-ASN / Honorer' = 'Non-ASN / Honorer';
          const kpClean = kepegawaianStr.toString().trim().toUpperCase();
          if (kpClean.includes('PNS')) kepegawaian = 'PNS';
          else if (kpClean.includes('PPPK') || kpClean.includes('P3K')) kepegawaian = 'PPPK';

          let status: 'Aktif' | 'Tidak Aktif' = 'Aktif';
          const stClean = statusStr.toString().trim().toUpperCase();
          if (stClean.includes('TIDAK') || stClean.includes('INACTIVE') || stClean.includes('NON')) {
            status = 'Tidak Aktif';
          }

          const nip = row['NIP'] || row['nip'] || '';
          const nik = row['NIK'] || row['nik'] || '';
          const npa = row['NPA'] || row['npa'] || '';

          try {
            const res = await fetch('/api/anggota', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({
                nama,
                nip: nip.toString() === '-' ? '' : nip.toString(),
                nik: nik.toString() === '-' ? '' : nik.toString(),
                npa: npa.toString() === '-' ? '' : npa.toString(),
                sekolah,
                status,
                kepegawaian,
                fotoKta: ''
              })
            });
            if (res.ok) {
              successCount++;
            } else {
              errorCount++;
            }
          } catch (err) {
            errorCount++;
          }
        }

        Swal.fire({
          title: 'Import Selesai',
          text: `Berhasil mengimport ${successCount} data. Gagal: ${errorCount} data.`,
          icon: successCount > 0 ? 'success' : 'error'
        });

        e.target.value = '';
        fetchData();
      } catch (err) {
        console.error(err);
        Swal.fire('Error', 'Gagal membaca file Excel. Harap pastikan format file benar.', 'error');
      }
    };
    reader.readAsBinaryString(file);
  };

  // Theme color styling for Admin panel
  const getNavColorClass = () => {
    switch (adminNavColor) {
      case 'blue': return 'bg-[#1E3A8A] text-white border-b border-blue-900';
      case 'red': return 'bg-red-800 text-white';
      case 'green': return 'bg-emerald-800 text-white';
      case 'yellow': return 'bg-amber-600 text-slate-950';
      default: return 'bg-[#1E3A8A] text-white border-b border-blue-900'; // Default Sleek theme blue
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col md:flex-row font-sans text-slate-800">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-200 flex items-center gap-3 bg-white">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border-2 border-yellow-400 shadow-sm shrink-0 overflow-hidden">
            <img 
              src={settings?.logo || '/uploads/logo-pgri.png'} 
              alt="Logo PGRI" 
              className="w-8 h-8 object-contain"
              onError={(e) => {
                e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/d/dd/Logo_PGRI.png";
              }}
            />
          </div>
          <div>
            <h1 className="font-extrabold text-blue-900 text-sm tracking-wide">CMS ADMIN</h1>
            <p className="text-[10px] text-yellow-600 font-bold uppercase tracking-widest mt-0.5">PGRI Pasirwangi</p>
          </div>
        </div>

        {/* Sidebar Nav List */}
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-6 mb-2 px-6">Main Navigation</div>
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          <button 
            onClick={() => setActiveMenu('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeMenu === 'dashboard' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMenu === 'dashboard' ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
            Dashboard
          </button>

          <button 
            onClick={() => setActiveMenu('anggota')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeMenu === 'anggota' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMenu === 'anggota' ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
            Anggota PGRI
          </button>

          <button 
            onClick={() => setActiveMenu('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeMenu === 'settings' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMenu === 'settings' ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
            Pengaturan Web
          </button>

          <button 
            onClick={() => setActiveMenu('profile')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeMenu === 'profile' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMenu === 'profile' ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
            Profil Website
          </button>

          <button 
            onClick={() => setActiveMenu('sliders')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeMenu === 'sliders' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMenu === 'sliders' ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
            Slider Banner
          </button>

          <button 
            onClick={() => setActiveMenu('pengurus')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeMenu === 'pengurus' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMenu === 'pengurus' ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
            Data Pengurus
          </button>

          <button 
            onClick={() => setActiveMenu('news')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeMenu === 'news' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMenu === 'news' ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
            Berita PGRI
          </button>

          <button 
            onClick={() => setActiveMenu('categories')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeMenu === 'categories' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMenu === 'categories' ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
            Kategori Berita
          </button>

          <button 
            onClick={() => setActiveMenu('galleries')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeMenu === 'galleries' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMenu === 'galleries' ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
            Galeri Media
          </button>

          <button 
            onClick={() => setActiveMenu('agendas')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeMenu === 'agendas' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMenu === 'agendas' ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
            Agenda Organisasi
          </button>

          <button 
            onClick={() => setActiveMenu('downloads')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeMenu === 'downloads' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMenu === 'downloads' ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
            Download Berkas
          </button>

          <button 
            onClick={() => setActiveMenu('contacts')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeMenu === 'contacts' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className={`w-2 h-2 rounded-full ${activeMenu === 'contacts' ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
            Pesan Masuk
          </button>
        </nav>

        {/* Footer info & logout */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2 mt-auto">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-sm font-bold transition-all"
          >
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            Keluar Panel
          </button>
        </div>
      </aside>

      {/* Main CMS Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Top Navbar */}
        <header className={`${getNavColorClass()} h-20 px-6 sm:px-8 flex justify-between items-center shadow transition-all duration-300`}>
          <div className="flex items-center gap-3">
            <span className="text-lg font-extrabold capitalize tracking-wide">{activeMenu} Management</span>
          </div>

          {/* Color navbar selector */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-black/10 px-3 py-1.5 rounded-full border border-white/10">
              <Palette className="h-3.5 w-3.5 opacity-80" />
              <span className="text-[11px] font-bold uppercase tracking-wider hidden sm:inline">Tema Navbar:</span>
              <div className="flex gap-1.5">
                {['slate', 'blue', 'green', 'yellow'].map((col) => (
                  <button 
                    key={col}
                    onClick={() => setAdminNavColor(col)}
                    className={`h-4 w-4 rounded-full border border-white/40 transition-transform hover:scale-125 ${col === 'slate' ? 'bg-slate-900' : col === 'blue' ? 'bg-blue-600' : col === 'green' ? 'bg-emerald-600' : 'bg-amber-400'}`}
                  />
                ))}
              </div>
            </div>

            <button 
              onClick={onLogout}
              className="p-2.5 rounded-full bg-white/10 hover:bg-red-500 hover:text-white transition-all text-slate-200"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* CMS Page Content Container */}
        <main className="p-6 sm:p-8 flex-1">
          
          {/* ==================== 1. DASHBOARD ==================== */}
          {activeMenu === 'dashboard' && stats && (
            <div className="space-y-8">
              <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900">Selamat Datang, Pengurus PGRI Pasirwangi!</h2>
                  <p className="text-sm text-slate-500 mt-1">Gunakan panel ini untuk memperbarui seluruh isi website landing page secara real-time.</p>
                </div>
                <button 
                  onClick={() => Swal.fire('Halo!', 'Gunakan menu di samping kiri untuk mengelola berita, agenda, pengurus, dll.', 'info')}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow"
                >
                  Panduan Singkat
                </button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Jumlah Berita</span>
                  <span className="text-3xl font-extrabold text-slate-900 mt-2 block">{stats.newsCount}</span>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Agenda Organisasi</span>
                  <span className="text-3xl font-extrabold text-slate-900 mt-2 block">{stats.agendaCount}</span>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Galeri Media</span>
                  <span className="text-3xl font-extrabold text-slate-900 mt-2 block">{stats.galleryCount}</span>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Download Dokumen</span>
                  <span className="text-3xl font-extrabold text-slate-900 mt-2 block">{stats.downloadCount}</span>
                </div>
              </div>

              {/* Extra details stats row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                  <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider mb-4 border-l-4 border-blue-600 pl-2">Informasi Anggota</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Pengurus Terdaftar:</span>
                      <span className="font-bold text-slate-900">{stats.pengurusCount} Orang</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Pengunjung (Dummy):</span>
                      <span className="font-bold text-slate-900">{stats.visitorCount} Pengunjung</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col justify-center text-center">
                  <Palette className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="font-bold text-slate-900">Tema Admin</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">Anda dapat memilih warna navigasi admin sesuka hati pada panel bar atas.</p>
                </div>

                {/* Supabase Status Card */}
                {supabaseStatus && (
                  <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider border-l-4 border-emerald-500 pl-2">Koneksi Supabase</h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1.5 ${supabaseStatus.connected ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-amber-50 text-amber-600 border border-amber-200'}`}>
                          <span className={`h-2 w-2 rounded-full ${supabaseStatus.connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-pulse'}`}></span>
                          {supabaseStatus.connected ? 'TERHUBUNG' : 'PERLU SETUP'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed mb-3">
                        {supabaseStatus.connected 
                          ? 'Situs web Anda berhasil terhubung dan tersinkronisasi secara real-time dengan database awan Supabase!' 
                          : 'Database awan memerlukan pembuatan tabel "site_data" untuk memulai sinkronisasi.'}
                      </p>
                      <div className="text-[10px] font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-100 overflow-x-auto text-slate-500 break-all select-all">
                        <span className="font-bold text-slate-700">Project:</span> pgri_pasirwangi-pro<br/>
                        <span className="font-bold text-slate-700">ID:</span> bnyupwioepgpbualvtkr
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2 mt-3">
                      <button 
                        onClick={handleSyncSupabase}
                        disabled={isSyncingSupabase}
                        className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all shadow text-white ${isSyncingSupabase ? 'bg-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'}`}
                      >
                        {isSyncingSupabase ? 'Sedang Menyimpan...' : 'Simpan & Selaraskan Data Sekarang'}
                      </button>

                      <button 
                        onClick={() => {
                          Swal.fire({
                            title: 'Inisialisasi Database Supabase',
                            html: `<div class="text-left space-y-4 font-sans">
                              <p class="text-sm text-slate-600">Salin kode SQL di bawah ini, buka tab <b>SQL Editor</b> di Dashboard Supabase Anda, lalu klik <b>Run</b>:</p>
                              <pre class="bg-slate-900 text-emerald-400 p-3 rounded-lg text-xs font-mono overflow-x-auto text-left select-all whitespace-pre">${supabaseStatus.sql}</pre>
                              <p class="text-xs text-amber-600 font-semibold bg-amber-50 p-2 rounded border border-amber-200">Setelah menjalankan SQL ini, muat ulang halaman dashboard admin ini untuk memulai sinkronisasi data pertama Anda!</p>
                            </div>`,
                            confirmButtonText: 'Tutup',
                            confirmButtonColor: '#2563EB',
                            width: '600px'
                          });
                        }}
                        className="w-full py-2 rounded-xl text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-all"
                      >
                        {supabaseStatus.connected ? 'Lihat Kode SQL Setup' : 'Lakukan Setup / Buat Tabel'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== ANGGOTA (MEMBERS) MANAGEMENT ==================== */}
          {activeMenu === 'anggota' && (
            <div className="space-y-8 animate-fade-in">
              {/* Header Panel */}
              <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900">Sistem Informasi Keanggotaan PGRI Pasirwangi</h2>
                  <p className="text-sm text-slate-500 mt-1">Kelola database keanggotaan guru, cetak KTA, rekapitulasi kepegawaian, serta ekspor-impor Excel secara otomatis.</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={handleDownloadTemplate}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border border-slate-200"
                  >
                    <DlIcon className="w-4 h-4" /> Download Template
                  </button>
                  <label className="px-4 py-2.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border border-blue-200 cursor-pointer">
                    <Upload className="w-4 h-4" /> Import Excel
                    <input 
                      type="file" 
                      accept=".xlsx, .xls" 
                      onChange={handleImportExcel} 
                      className="hidden" 
                    />
                  </label>
                  <button 
                    onClick={handleExportExcel}
                    className="px-4 py-2.5 bg-[#107C41] hover:bg-[#0E6C38] text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow"
                  >
                    <DlIcon className="w-4 h-4" /> Export Excel
                  </button>
                </div>
              </div>

              {/* Stat Boxes */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm bg-gradient-to-br from-white to-emerald-50/20 relative overflow-hidden">
                  <div className="absolute right-4 top-4 bg-emerald-100 text-emerald-800 p-2 rounded-xl">
                    <Users className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Total Guru</span>
                  <span className="text-3xl font-extrabold text-slate-900 mt-2 block">{anggotaList.length}</span>
                  <p className="text-[10px] text-slate-500 mt-1 font-semibold">Semua jenjang sekolah terdaftar</p>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm bg-gradient-to-br from-white to-purple-50/20 relative overflow-hidden">
                  <div className="absolute right-4 top-4 bg-purple-100 text-purple-800 p-2 rounded-xl">
                    <Check className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Jumlah Guru PPPK</span>
                  <span className="text-3xl font-extrabold text-slate-900 mt-2 block">
                    {anggotaList.filter(a => a.kepegawaian === 'PPPK').length}
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1 font-semibold">Pegawai Pemerintah Perjanjian Kerja</p>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-blue-100 shadow-sm bg-gradient-to-br from-white to-blue-50/20 relative overflow-hidden">
                  <div className="absolute right-4 top-4 bg-blue-100 text-blue-800 p-2 rounded-xl">
                    <Check className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Jumlah PNS</span>
                  <span className="text-3xl font-extrabold text-slate-900 mt-2 block">
                    {anggotaList.filter(a => a.kepegawaian === 'PNS').length}
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1 font-semibold">Pegawai Negeri Sipil aktif</p>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-amber-100 shadow-sm bg-gradient-to-br from-white to-amber-50/20 relative overflow-hidden">
                  <div className="absolute right-4 top-4 bg-amber-100 text-amber-800 p-2 rounded-xl">
                    <Check className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Jumlah Anggota</span>
                  <span className="text-3xl font-extrabold text-slate-900 mt-2 block">
                    {anggotaList.filter(a => a.status === 'Aktif').length}
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1 font-semibold">Berstatus aktif dengan KTA</p>
                </div>
              </div>

              {/* Graphic Chart & Calendar Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                
                {/* Left: Custom SVG Bar Chart */}
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm lg:col-span-3 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 border-l-4 border-blue-600 pl-3">Visualisasi Data Anggota</h3>
                    <p className="text-xs text-slate-400 mt-1">Grafik rekapitulasi data jenis kepegawaian dan status keanggotaan PGRI.</p>
                  </div>

                  {/* SVG Chart Rendering */}
                  <div className="mt-6 flex flex-col justify-end h-64 border-b border-slate-100 pb-2 relative">
                    {/* Background Grid Lines */}
                    <div className="absolute inset-x-0 top-0 h-full flex flex-col justify-between pointer-events-none opacity-50">
                      <div className="border-b border-dashed border-slate-100 w-full h-0"></div>
                      <div className="border-b border-dashed border-slate-100 w-full h-0"></div>
                      <div className="border-b border-dashed border-slate-100 w-full h-0"></div>
                      <div className="border-b border-dashed border-slate-100 w-full h-0"></div>
                      <div className="border-b border-dashed border-slate-100 w-full h-0"></div>
                    </div>

                    {/* Chart Bars Grid */}
                    <div className="grid grid-cols-5 gap-4 items-end h-full relative z-10 px-4">
                      {(() => {
                        const tg = anggotaList.length;
                        const tppk = anggotaList.filter(a => a.kepegawaian === 'PPPK').length;
                        const tpns = anggotaList.filter(a => a.kepegawaian === 'PNS').length;
                        const ta = anggotaList.filter(a => a.status === 'Aktif').length;
                        const tta = anggotaList.filter(a => a.status === 'Tidak Aktif').length;
                        const maxVal = Math.max(tg, tppk, tpns, ta, tta, 5);

                        const items = [
                          { label: 'Total Guru', val: tg, gradient: 'from-blue-500 to-blue-600', text: 'text-blue-600' },
                          { label: 'Guru PPPK', val: tppk, gradient: 'from-purple-500 to-purple-600', text: 'text-purple-600' },
                          { label: 'Guru PNS', val: tpns, gradient: 'from-teal-500 to-teal-600', text: 'text-teal-600' },
                          { label: 'Anggota Aktif', val: ta, gradient: 'from-emerald-500 to-emerald-600', text: 'text-emerald-600' },
                          { label: 'Tidak Aktif', val: tta, gradient: 'from-rose-500 to-rose-600', text: 'text-rose-600' }
                        ];

                        return items.map((item, idx) => {
                          const percent = (item.val / maxVal) * 90; // max height of 90%
                          return (
                            <div key={idx} className="flex flex-col items-center group cursor-pointer">
                              {/* Pop value indicator */}
                              <span className={`text-xs font-extrabold ${item.text} mb-2 transition-all group-hover:scale-125`}>
                                {item.val}
                              </span>
                              {/* Vertical Bar */}
                              <div 
                                style={{ height: `${percent}%` }}
                                className={`w-full bg-gradient-to-t ${item.gradient} rounded-t-xl transition-all duration-500 shadow-md group-hover:brightness-110 min-h-[4px]`}
                              />
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>

                  {/* Chart Legends */}
                  <div className="grid grid-cols-5 gap-2 text-center mt-3 text-[10px] font-bold text-slate-500 tracking-wider uppercase">
                    <span>Total Guru</span>
                    <span>Guru PPPK</span>
                    <span>Guru PNS</span>
                    <span>Aktif</span>
                    <span>Tidak Aktif</span>
                  </div>
                </div>

                {/* Right: Modern Dynamic Calendar */}
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm lg:col-span-2 flex flex-col justify-between">
                  <AdminCalendar />
                </div>
              </div>

              {/* Input Data Form Card */}
              <div id="anggota-form-card" className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-8">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-xl font-bold border-l-4 border-amber-400 pl-3 text-slate-900">
                    {editingAnggotaId ? 'Edit Data Anggota' : 'Tambah Anggota Baru'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Silakan isi semua formulir isian di bawah ini dengan lengkap untuk menambahkan atau merubah data guru.
                  </p>
                </div>

                <form onSubmit={handleAnggotaSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama Lengkap Guru *</label>
                      <input 
                        type="text" 
                        required
                        value={anggotaForm.nama || ''}
                        onChange={(e) => setAnggotaForm({ ...anggotaForm, nama: e.target.value })}
                        className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none font-semibold text-slate-800"
                        placeholder="Contoh: Drs. Ahmad Fauzi, M.Pd"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">NIP (Nomor Induk Pegawai)</label>
                      <input 
                        type="text" 
                        value={anggotaForm.nip || ''}
                        onChange={(e) => setAnggotaForm({ ...anggotaForm, nip: e.target.value })}
                        className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none text-slate-800"
                        placeholder="Isi jika PNS/PPPK"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">NIK (Nomor Induk Kependudukan)</label>
                      <input 
                        type="text" 
                        value={anggotaForm.nik || ''}
                        onChange={(e) => setAnggotaForm({ ...anggotaForm, nik: e.target.value })}
                        className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none text-slate-800"
                        placeholder="Masukkan 16 digit NIK"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">NPA (Nomor Pokok Anggota PGRI)</label>
                      <input 
                        type="text" 
                        value={anggotaForm.npa || ''}
                        onChange={(e) => setAnggotaForm({ ...anggotaForm, npa: e.target.value })}
                        className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none text-slate-800 font-mono"
                        placeholder="Masukkan NPA PGRI"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Sekolah Tempat Tugas *</label>
                      <input 
                        type="text" 
                        required
                        value={anggotaForm.sekolah || ''}
                        onChange={(e) => setAnggotaForm({ ...anggotaForm, sekolah: e.target.value })}
                        className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none text-slate-800"
                        placeholder="Contoh: SDN 1 Pasirwangi"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Kategori Kepegawaian *</label>
                      <select 
                        value={anggotaForm.kepegawaian || 'PNS'}
                        onChange={(e) => setAnggotaForm({ ...anggotaForm, kepegawaian: e.target.value as any })}
                        className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none text-slate-800 font-semibold"
                      >
                        <option value="PNS">PNS (Pegawai Negeri Sipil)</option>
                        <option value="PPPK">PPPK (Pegawai Pemerintah Perjanjian Kerja)</option>
                        <option value="Non-ASN / Honorer">Non-ASN / Honorer</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Status Keanggotaan *</label>
                      <select 
                        value={anggotaForm.status || 'Aktif'}
                        onChange={(e) => {
                          const val = e.target.value as any;
                          setAnggotaForm({ 
                            ...anggotaForm, 
                            status: val,
                            // Clear fotoKta if becoming inactive
                            fotoKta: val === 'Tidak Aktif' ? '' : anggotaForm.fotoKta
                          });
                        }}
                        className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none text-slate-800 font-semibold"
                      >
                        <option value="Aktif">Aktif</option>
                        <option value="Tidak Aktif">Tidak Aktif</option>
                      </select>
                    </div>

                    {/* Conditional File Upload */}
                    {anggotaForm.status === 'Aktif' && (
                      <div className="animate-slide-down">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Upload Foto Kartu Anggota (Foto KTA)</label>
                        <div className="mt-2 flex items-center gap-4">
                          <label className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all border border-slate-200 cursor-pointer">
                            <Upload className="w-4 h-4" /> Pilih Foto KTA
                            <input 
                              type="file" 
                              accept="image/*"
                              onChange={(e) => handleFileUpload(e, ['png', 'jpg', 'jpeg'], 2, (url) => setAnggotaForm({ ...anggotaForm, fotoKta: url }))}
                              className="hidden" 
                            />
                          </label>
                          {anggotaForm.fotoKta ? (
                            <div className="flex items-center gap-2">
                              <img src={anggotaForm.fotoKta} alt="Foto KTA Preview" className="w-10 h-10 object-cover rounded-lg border border-slate-200" />
                              <span className="text-xs text-emerald-600 font-bold">Foto KTA Berhasil Diupload</span>
                              <button 
                                type="button" 
                                onClick={() => setAnggotaForm({ ...anggotaForm, fotoKta: '' })}
                                className="text-xs text-rose-500 font-bold hover:underline ml-2"
                              >
                                Hapus
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 font-medium">Belum ada foto yang dipilih.</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-6 border-t border-slate-100 flex items-center gap-3">
                    <button 
                      type="submit"
                      className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow transition-all text-xs uppercase tracking-wider"
                    >
                      {editingAnggotaId ? 'Simpan Perubahan Anggota' : 'Daftarkan Anggota PGRI'}
                    </button>
                    {editingAnggotaId && (
                      <button 
                        type="button"
                        onClick={() => {
                          setEditingAnggotaId(null);
                          setAnggotaForm({
                            nama: '',
                            nip: '',
                            nik: '',
                            npa: '',
                            sekolah: '',
                            status: 'Aktif',
                            fotoKta: '',
                            kepegawaian: 'PNS'
                          });
                        }}
                        className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold transition-all text-xs uppercase tracking-wider"
                      >
                        Batal Edit
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Table List Card */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white">
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">REKAPITULASI DATA</h2>
                    <p className="text-xs text-slate-500 mt-1">Daftar lengkap seluruh rekap data keanggotaan PGRI Pasirwangi.</p>
                  </div>

                  {/* Search input */}
                  <div className="w-full md:w-80 relative">
                    <input 
                      type="text"
                      placeholder="Cari berdasarkan nama atau sekolah..."
                      value={searchAnggota}
                      onChange={(e) => {
                        setSearchAnggota(e.target.value);
                        setCurrentAnggotaPage(1); // reset to page 1 on search
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-10 py-2.5 text-xs focus:bg-white outline-none font-semibold text-slate-800"
                    />
                    <div className="absolute right-3.5 top-3 text-slate-400">
                      &ouml;
                    </div>
                  </div>
                </div>

                {/* Table Box */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="py-4 px-6 text-[10px] font-bold uppercase text-slate-400 text-center w-16">No</th>
                        <th className="py-4 px-6 text-[10px] font-bold uppercase text-slate-400">Nama Lengkap</th>
                        <th className="py-4 px-6 text-[10px] font-bold uppercase text-slate-400">NIP / NIK</th>
                        <th className="py-4 px-6 text-[10px] font-bold uppercase text-slate-400">NPA PGRI</th>
                        <th className="py-4 px-6 text-[10px] font-bold uppercase text-slate-400">Sekolah Tugas</th>
                        <th className="py-4 px-6 text-[10px] font-bold uppercase text-slate-400">Kepegawaian</th>
                        <th className="py-4 px-6 text-[10px] font-bold uppercase text-slate-400 text-center">Status</th>
                        <th className="py-4 px-6 text-[10px] font-bold uppercase text-slate-400 text-center">Foto KTA</th>
                        <th className="py-4 px-6 text-[10px] font-bold uppercase text-slate-400 text-center w-36">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {(() => {
                        const filtered = anggotaList.filter(a => {
                          const term = searchAnggota.toLowerCase();
                          return a.nama.toLowerCase().includes(term) || a.sekolah.toLowerCase().includes(term);
                        });

                        const itemsPerPage = 10;
                        const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
                        const startIndex = (currentAnggotaPage - 1) * itemsPerPage;
                        const pageItems = filtered.slice(startIndex, startIndex + itemsPerPage);

                        if (pageItems.length === 0) {
                          return (
                            <tr>
                              <td colSpan={9} className="py-8 text-center text-slate-400 font-semibold text-xs">
                                Tidak ada data anggota yang ditemukan.
                              </td>
                            </tr>
                          );
                        }

                        return (
                          <>
                            {pageItems.map((a, idx) => {
                              const overallIdx = startIndex + idx + 1;
                              return (
                                <tr key={a.id} className="hover:bg-slate-50/50 transition-all font-medium">
                                  <td className="py-4 px-6 text-center text-slate-500 font-mono text-xs">{overallIdx}</td>
                                  <td className="py-4 px-6">
                                    <div className="font-bold text-slate-900">{a.nama}</div>
                                  </td>
                                  <td className="py-4 px-6">
                                    <div className="text-xs text-slate-800 font-bold">NIP: {a.nip || '-'}</div>
                                    <div className="text-[10px] text-slate-400 mt-0.5 font-mono">NIK: {a.nik || '-'}</div>
                                  </td>
                                  <td className="py-4 px-6 text-xs text-slate-800 font-mono font-bold">{a.npa || '-'}</td>
                                  <td className="py-4 px-6 text-slate-700 font-semibold">{a.sekolah}</td>
                                  <td className="py-4 px-6 text-xs">
                                    <span className={`px-2.5 py-1 rounded-full font-extrabold text-[10px] ${
                                      a.kepegawaian === 'PNS' 
                                        ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                                        : a.kepegawaian === 'PPPK'
                                        ? 'bg-purple-50 text-purple-700 border border-purple-100'
                                        : 'bg-amber-50 text-amber-800 border border-amber-100'
                                    }`}>
                                      {a.kepegawaian}
                                    </span>
                                  </td>
                                  <td className="py-4 px-6 text-center">
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                      a.status === 'Aktif' 
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                                    }`}>
                                      {a.status}
                                    </span>
                                  </td>
                                  <td className="py-4 px-6 text-center">
                                    <button 
                                      type="button"
                                      onClick={() => {
                                        // Save chosen item
                                        setSelectedKtaImage(a.id);
                                      }}
                                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold transition-all"
                                    >
                                      Preview KTA
                                    </button>
                                  </td>
                                  <td className="py-4 px-6 text-center">
                                    <div className="flex justify-center gap-2">
                                      <button 
                                        onClick={() => handleEditAnggota(a)}
                                        className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-all"
                                        title="Ubah Anggota"
                                      >
                                        <Edit2 className="w-3.5 h-3.5" />
                                      </button>
                                      <button 
                                        onClick={() => handleDeleteAnggota(a.id)}
                                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all"
                                        title="Hapus Anggota"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}

                            {/* Pagination bar inside tbody as row */}
                            {totalPages > 1 && (
                              <tr>
                                <td colSpan={9} className="py-4 px-6">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-slate-400 font-bold">
                                      Halaman {currentAnggotaPage} dari {totalPages}
                                    </span>
                                    <div className="flex gap-1">
                                      {Array.from({ length: totalPages }).map((_, pIdx) => {
                                        const pageNum = pIdx + 1;
                                        return (
                                          <button 
                                            key={pIdx}
                                            onClick={() => setCurrentAnggotaPage(pageNum)}
                                            className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${
                                              currentAnggotaPage === pageNum 
                                                ? 'bg-blue-600 text-white shadow-sm' 
                                                : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
                                            }`}
                                          >
                                            {pageNum}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </>
                        );
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* MODERN EXQUISITE DYNAMIC MODAL PREVIEW FOR KTA */}
              {selectedKtaImage && (
                <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center z-50 p-4 sm:p-6 animate-fade-in no-print">
                  {/* Print Styling Injection */}
                  <style dangerouslySetInnerHTML={{__html: `
                    @media print {
                      /* Hide everything else on the page */
                      body * {
                        visibility: hidden !important;
                        display: none !important;
                      }
                      
                      /* Isolate and display only the print container */
                      #kta-print-container, #kta-print-container * {
                        visibility: visible !important;
                        display: block !important;
                      }
                      
                      #kta-print-container {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        height: 100% !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        background: white !important;
                        display: flex !important;
                        align-items: center !important;
                        justify-content: center !important;
                      }

                      .print-kta-img {
                        width: 85.6mm !important;
                        height: 53.98mm !important;
                        object-fit: contain !important;
                        border: 1px solid #ccc !important;
                        border-radius: 8px !important;
                        page-break-inside: avoid !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                      }
                    }
                  `}} />

                  {(() => {
                    const chosen = anggotaList.find(a => a.id === selectedKtaImage);
                    if (!chosen) {
                      setSelectedKtaImage(null);
                      return null;
                    }

                    const handleDownloadKta = async (url: string, name: string) => {
                      try {
                        const response = await fetch(url);
                        const blob = await response.blob();
                        const blobUrl = window.URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = blobUrl;
                        link.download = `KTA_${name.replace(/\s+/g, '_')}.jpg`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        window.URL.revokeObjectURL(blobUrl);
                      } catch (error) {
                        // Fallback to open in new tab if blob fetch fails
                        window.open(url, '_blank');
                      }
                    };

                    return (
                      <div className="flex flex-col items-center max-w-2xl w-full text-center">
                        {/* Header Info */}
                        <div className="mb-6">
                          <span className="bg-red-500/10 text-red-400 border border-red-500/25 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">PRATINJAU KARTU TANDA ANGGOTA</span>
                          <h3 className="text-xl sm:text-2xl font-black text-white mt-2 tracking-tight uppercase">{chosen.nama}</h3>
                          <p className="text-xs text-slate-400 mt-1 font-bold tracking-wider">
                            NPA: {chosen.npa || 'BELUM TERDAFTAR'} • {chosen.sekolah}
                          </p>
                        </div>

                        {/* KTA Image Container */}
                        <div className="w-full relative group mb-8 flex justify-center">
                          <div className="absolute -inset-1.5 bg-gradient-to-r from-red-600 to-amber-500 rounded-2xl blur-xl opacity-30 group-hover:opacity-45 transition-all duration-500"></div>
                          
                          <div className="relative z-10 max-w-xl w-full aspect-[1.586/1] bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden flex items-center justify-center">
                            {chosen.fotoKta ? (
                              <img 
                                src={chosen.fotoKta} 
                                alt={`KTA ${chosen.nama}`} 
                                className="w-full h-full object-contain select-none"
                              />
                            ) : (
                              <div className="p-8 text-center flex flex-col items-center justify-center gap-3 max-w-md">
                                <div className="p-4 bg-slate-800/60 rounded-full text-slate-500">
                                  <ImageIcon className="w-10 h-10" />
                                </div>
                                <h4 className="font-extrabold text-slate-300 text-sm">Berkas KTA Belum Diunggah</h4>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                  Belum ada file KTA utuh hasil upload untuk anggota ini. Silakan unggah berkas KTA melalui menu ubah/edit anggota terlebih dahulu.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* HIGH-FIDELITY PRINT WORKSPACE CONTAINER (RENDERED AND SEEN ONLY IN PRINT PAGE) */}
                        {chosen.fotoKta && (
                          <div id="kta-print-container" className="hidden">
                            <img 
                              src={chosen.fotoKta} 
                              alt={`KTA ${chosen.nama}`} 
                              className="print-kta-img"
                            />
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-3 justify-center w-full">
                          {chosen.fotoKta && (
                            <>
                              <button 
                                type="button" 
                                onClick={() => window.print()}
                                className="px-5 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-black transition-all flex items-center gap-2 shadow-lg shadow-red-600/20 uppercase tracking-widest border border-red-500"
                              >
                                <Printer className="w-4 h-4" /> Cetak KTA (PVC / A4)
                              </button>
                              <button 
                                type="button" 
                                onClick={() => handleDownloadKta(chosen.fotoKta!, chosen.nama)}
                                className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black transition-all flex items-center gap-2 shadow-md uppercase tracking-widest border border-slate-700"
                              >
                                <DlIcon className="w-4 h-4" /> Unduh Berkas
                              </button>
                            </>
                          )}
                          <button 
                            type="button" 
                            onClick={() => setSelectedKtaImage(null)}
                            className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-black transition-all shadow-md uppercase tracking-widest border border-slate-800"
                          >
                            Tutup Preview
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* ==================== 2. WEBSITE SETTINGS ==================== */}
          {activeMenu === 'settings' && settings && (
            <div className="space-y-8">
              <form onSubmit={handleSettingsSubmit} className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-8">
              <h2 className="text-xl font-bold border-l-4 border-amber-400 pl-3 text-slate-900">Pengaturan Identitas Website</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama Website / Organisasi</label>
                  <input 
                    type="text" 
                    required
                    value={settingsForm.siteName || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, siteName: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Tema Warna Navbar Landing Page</label>
                  <select 
                    value={settingsForm.navbarColor || 'blue'}
                    onChange={(e) => setSettingsForm({ ...settingsForm, navbarColor: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                  >
                    <option value="blue">PGRI Biru</option>
                    <option value="slate">Slate Elegan</option>
                    <option value="yellow">Kuning Emas</option>
                    <option value="indigo">Indigo Modern</option>
                  </select>
                </div>
              </div>

              {/* Logo / Favicon Upload */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-slate-100">
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Logo PGRI (Direktori PC)</label>
                  <div className="flex items-center gap-4">
                    <img 
                      src={settingsForm.logo || '/uploads/logo-pgri.png'} 
                      alt="Logo preview" 
                      className="h-16 w-16 object-contain border border-slate-100 p-2 rounded-xl bg-slate-50"
                      onError={(e) => {
                        e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/d/dd/Logo_PGRI.png";
                      }}
                    />
                    <div className="flex-1">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, ['png', 'jpg', 'jpeg', 'svg'], 2, (url) => setSettingsForm({ ...settingsForm, logo: url }))}
                        className="hidden" 
                        id="upload-logo-file"
                      />
                      <label htmlFor="upload-logo-file" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 shadow">
                        <Upload className="h-3.5 w-3.5" /> Pilih File Logo
                      </label>
                      <p className="text-[10px] text-slate-400 mt-1">Hanya file PNG, JPG, JPEG, SVG. Maksimal 2MB.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Favicon Website (Direktori PC)</label>
                  <div className="flex items-center gap-4">
                    <img src={settingsForm.favicon || '/uploads/favicon.ico'} alt="Favicon preview" className="h-10 w-10 object-contain border border-slate-100 p-1.5 rounded-xl bg-slate-50" />
                    <div className="flex-1">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, ['ico', 'png', 'jpg', 'jpeg'], 1, (url) => setSettingsForm({ ...settingsForm, favicon: url }))}
                        className="hidden" 
                        id="upload-fav-file"
                      />
                      <label htmlFor="upload-fav-file" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 shadow">
                        <Upload className="h-3.5 w-3.5" /> Pilih File Favicon
                      </label>
                      <p className="text-[10px] text-slate-400 mt-1">Hanya berkas ICO, PNG, JPG, JPEG. Maksimal 1MB.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contacts */}
              <h2 className="text-xl font-bold border-l-4 border-amber-400 pl-3 text-slate-900 pt-4">Data Kontak & Hubungan</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Alamat Lengkap</label>
                  <textarea 
                    rows={3}
                    value={settingsForm.address || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none resize-none"
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">E-mail</label>
                    <input 
                      type="email" 
                      value={settingsForm.email || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                      className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Telepon</label>
                      <input 
                        type="text" 
                        value={settingsForm.phone || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                        className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">WhatsApp</label>
                      <input 
                        type="text" 
                        value={settingsForm.whatsapp || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                        className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Social links */}
              <h2 className="text-xl font-bold border-l-4 border-amber-400 pl-3 text-slate-900 pt-4">Media Sosial</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Facebook URL</label>
                  <input 
                    type="url" 
                    value={settingsForm.facebook || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, facebook: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Instagram URL</label>
                  <input 
                    type="url" 
                    value={settingsForm.instagram || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, instagram: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">YouTube URL</label>
                  <input 
                    type="url" 
                    value={settingsForm.youtube || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, youtube: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                  />
                </div>
              </div>

              {/* SEO and Footer metadata */}
              <h2 className="text-xl font-bold border-l-4 border-amber-400 pl-3 text-slate-900 pt-4">Meta SEO & Footer</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">SEO Title</label>
                  <input 
                    type="text" 
                    value={settingsForm.seoTitle || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, seoTitle: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Copyright Text</label>
                    <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-extrabold uppercase tracking-widest flex items-center gap-1">
                      🔒 Dikunci
                    </span>
                  </div>
                  <input 
                    type="text" 
                    value={settingsForm.copyright || ''}
                    disabled
                    className="mt-2 bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-500 w-full outline-none cursor-not-allowed font-medium"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Meta Keywords</label>
                  <input 
                    type="text" 
                    value={settingsForm.metaKeywords || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, metaKeywords: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">SEO Description</label>
                <textarea 
                  rows={2}
                  value={settingsForm.seoDescription || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, seoDescription: e.target.value })}
                  className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none resize-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button 
                  type="submit"
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow transition-all"
                >
                  Simpan Pengaturan
                </button>
              </div>
            </form>

            {/* Dedicated Card for Credentials Update */}
            <form onSubmit={handleCredSubmit} className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-8">
              <h2 className="text-xl font-bold border-l-4 border-amber-400 pl-3 text-slate-900">Ubah Kredensial Admin</h2>
              <p className="text-xs text-slate-500 -mt-4 leading-relaxed">
                Ganti username login dan password administrator secara mandiri di sini. Isi bagian password hanya jika Anda ingin merubahnya.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Username Admin Baru</label>
                  <input 
                    type="text" 
                    required
                    value={credForm.username}
                    onChange={(e) => setCredForm({ ...credForm, username: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none font-semibold text-slate-800"
                    placeholder="Masukkan Username baru"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Password Saat Ini</label>
                  <input 
                    type="password" 
                    value={credForm.currentPassword}
                    onChange={(e) => setCredForm({ ...credForm, currentPassword: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                    placeholder="Masukkan Password saat ini jika ingin ganti password/username"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100 pt-6">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Password Baru</label>
                  <input 
                    type="password" 
                    value={credForm.newPassword}
                    onChange={(e) => setCredForm({ ...credForm, newPassword: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                    placeholder="Masukkan Password baru"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Konfirmasi Password Baru</label>
                  <input 
                    type="password" 
                    value={credForm.confirmPassword}
                    onChange={(e) => setCredForm({ ...credForm, confirmPassword: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                    placeholder="Ketik ulang Password baru"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button 
                  type="submit"
                  className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow transition-all text-xs uppercase tracking-wider"
                >
                  Simpan Kredensial Baru
                </button>
                <span className="text-[10px] text-slate-400 font-mono italic">
                  Keamanan Akun Administrator Cabang PGRI
                </span>
              </div>
            </form>
          </div>
        )}

          {/* ==================== 3. PROFIL WEBSITE (History, Vision, Welcome Speech) ==================== */}
          {activeMenu === 'profile' && profile && (
            <form onSubmit={handleProfileSubmit} className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-8">
              <h2 className="text-xl font-bold border-l-4 border-amber-400 pl-3 text-slate-900">Sejarah PGRI Pasirwangi</h2>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Teks Sejarah Singkat</label>
                <textarea 
                  rows={6}
                  value={profileForm.history || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, history: e.target.value })}
                  className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                />
              </div>

              <h2 className="text-xl font-bold border-l-4 border-amber-400 pl-3 text-slate-900 pt-4">Sambutan Ketua Cabang</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama Lengkap Ketua</label>
                  <input 
                    type="text" 
                    value={profileForm.welcomeName || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, welcomeName: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Jabatan Ketua</label>
                  <input 
                    type="text" 
                    value={profileForm.welcomeRole || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, welcomeRole: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Teks Lengkap Sambutan</label>
                <textarea 
                  rows={4}
                  value={profileForm.welcomeMessage || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, welcomeMessage: e.target.value })}
                  className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                />
              </div>

              {/* Photo upload */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Foto Ketua (Unggah dari PC)</label>
                <div className="flex items-center gap-4">
                  <img src={profileForm.welcomeImage || '/uploads/ketua.png'} alt="Preview ketua" className="h-24 w-24 object-cover border border-slate-100 p-1 rounded-xl bg-slate-50" />
                  <div>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, ['png', 'jpg', 'jpeg'], 2, (url) => setProfileForm({ ...profileForm, welcomeImage: url }))}
                      className="hidden" 
                      id="upload-ketua-photo"
                    />
                    <label htmlFor="upload-ketua-photo" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 shadow">
                      <Upload className="h-3.5 w-3.5" /> Ganti Foto Ketua
                    </label>
                    <p className="text-[10px] text-slate-400 mt-1">Hanya berkas gambar JPG, JPEG, PNG. Maksimal 2MB.</p>
                  </div>
                </div>
              </div>

              <h2 className="text-xl font-bold border-l-4 border-amber-400 pl-3 text-slate-900 pt-4">Visi & Misi PGRI</h2>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Teks Visi Utama</label>
                <textarea 
                  rows={2}
                  value={profileForm.vision || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, vision: e.target.value })}
                  className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white w-full outline-none"
                />
              </div>

              {/* Mission points list manager */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Poin-poin Misi</label>
                <div className="mt-3 space-y-2">
                  {profileForm.mission?.map((m, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-sm font-semibold">
                      <span>{idx + 1}. {m}</span>
                      <button 
                        type="button" 
                        onClick={() => {
                          const updated = profileForm.mission ? [...profileForm.mission] : [];
                          updated.splice(idx, 1);
                          setProfileForm({ ...profileForm, mission: updated });
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 mt-4">
                  <input 
                    type="text" 
                    value={newMissionItem}
                    onChange={(e) => setNewMissionItem(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:bg-white flex-1 outline-none"
                    placeholder="Tambah poin misi baru..."
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      if (!newMissionItem) return;
                      const current = profileForm.mission || [];
                      setProfileForm({ ...profileForm, mission: [...current, newMissionItem] });
                      setNewMissionItem('');
                    }}
                    className="px-4 py-2 bg-slate-950 text-white font-bold rounded-xl text-xs flex items-center gap-1.5"
                  >
                    <Plus className="h-4 w-4" /> Tambah Misi
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button 
                  type="submit"
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow transition-all"
                >
                  Simpan Profil
                </button>
              </div>
            </form>
          )}

          {/* ==================== 4. SLIDER BANNER ==================== */}
          {activeMenu === 'sliders' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form (5 cols) */}
              <form onSubmit={handleSliderSubmit} className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">
                  {editingSliderId ? 'Edit Banner Slider' : 'Tambah Banner Baru'}
                </h3>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Judul Utama Banner</label>
                  <input 
                    type="text" 
                    required
                    value={sliderForm.title || ''}
                    onChange={(e) => setSliderForm({ ...sliderForm, title: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Sub-judul Banner</label>
                  <textarea 
                    rows={3}
                    value={sliderForm.subtitle || ''}
                    onChange={(e) => setSliderForm({ ...sliderForm, subtitle: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Gambar Banner (Unggah dari PC)</label>
                  <div className="mt-3 flex items-center gap-4">
                    {sliderForm.image && (
                      <img src={sliderForm.image} alt="Banner preview" className="h-16 w-16 object-cover border rounded-lg bg-slate-50" />
                    )}
                    <div className="flex-1">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, ['png', 'jpg', 'jpeg'], 5, (url) => setSliderForm({ ...sliderForm, image: url }))}
                        className="hidden" 
                        id="upload-slider-file"
                      />
                      <label htmlFor="upload-slider-file" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 shadow">
                        <Upload className="h-3.5 w-3.5" /> Pilih Gambar PC
                      </label>
                      <p className="text-[10px] text-slate-400 mt-1">Format JPG, JPEG, PNG. Rekomendasi lebar 1920px. Maksimal 5MB.</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Tautan Tombol (Link)</label>
                    <input 
                      type="text" 
                      value={sliderForm.link || ''}
                      onChange={(e) => setSliderForm({ ...sliderForm, link: e.target.value })}
                      className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                      placeholder="Contoh: #profil"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Status Aktif</label>
                    <select 
                      value={sliderForm.active ? 'yes' : 'no'}
                      onChange={(e) => setSliderForm({ ...sliderForm, active: e.target.value === 'yes' })}
                      className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                    >
                      <option value="yes">Aktif (Tampilkan)</option>
                      <option value="no">Non-aktif (Sembunyikan)</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    type="submit"
                    className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow transition-all"
                  >
                    {editingSliderId ? 'Simpan Perubahan' : 'Terbitkan Banner'}
                  </button>
                  {editingSliderId && (
                    <button 
                      type="button"
                      onClick={() => {
                        setEditingSliderId(null);
                        setSliderForm({ title: '', subtitle: '', image: '', link: '', active: true });
                      }}
                      className="py-2.5 px-4 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-bold transition-all"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              {/* Sliders List (7 cols) */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">Banner Slider Terdaftar</h3>
                
                {sliders.length > 0 ? (
                  <div className="space-y-4">
                    {sliders.map((s) => (
                      <div key={s.id} className="flex items-center gap-4 p-4 border border-slate-100 rounded-2xl hover:bg-slate-50/50 transition-colors">
                        <img src={s.image} alt={s.title} className="h-14 w-20 object-cover rounded-lg border bg-slate-50 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-extrabold text-slate-900 text-sm line-clamp-1">{s.title}</h4>
                          <p className="text-slate-400 text-xs mt-0.5 line-clamp-1">{s.subtitle}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white ${s.active ? 'bg-green-600' : 'bg-red-500'}`}>
                              {s.active ? 'Aktif' : 'Non-aktif'}
                            </span>
                            <span className="text-[10px] font-bold text-slate-400 font-mono">Link: {s.link || '-'}</span>
                          </div>
                        </div>

                        <div className="flex gap-1">
                          <button 
                            onClick={() => {
                              setEditingSliderId(s.id);
                              setSliderForm(s);
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleSliderDelete(s.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 font-medium">Belum ada banner slider terdaftar.</p>
                )}
              </div>
            </div>
          )}

          {/* ==================== 5. DATA PENGURUS ==================== */}
          {activeMenu === 'pengurus' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form (5 cols) */}
              <form onSubmit={handlePengurusSubmit} className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">
                  {editingPengurusId ? 'Edit Anggota Pengurus' : 'Tambah Anggota Baru'}
                </h3>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama Lengkap Pengurus</label>
                  <input 
                    type="text" 
                    required
                    value={pengurusForm.name || ''}
                    onChange={(e) => setPengurusForm({ ...pengurusForm, name: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Jabatan Organisasi</label>
                  <input 
                    type="text" 
                    required
                    value={pengurusForm.role || ''}
                    onChange={(e) => setPengurusForm({ ...pengurusForm, role: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                    placeholder="Contoh: Wakil Sekretaris"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Masa Bakti</label>
                    <input 
                      type="text" 
                      required
                      value={pengurusForm.period || '2025 - 2030'}
                      onChange={(e) => setPengurusForm({ ...pengurusForm, period: e.target.value })}
                      className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Foto Pengurus (PC)</label>
                    <div className="mt-3">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, ['png', 'jpg', 'jpeg'], 2, (url) => setPengurusForm({ ...pengurusForm, image: url }))}
                        className="hidden" 
                        id="upload-pengurus-photo"
                      />
                      <label htmlFor="upload-pengurus-photo" className="px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-800 transition-colors inline-flex items-center gap-1 shadow">
                        <Upload className="h-3.5 w-3.5" /> Pilih Foto
                      </label>
                    </div>
                  </div>
                </div>

                {pengurusForm.image && (
                  <div className="flex justify-center border p-2 rounded-xl bg-slate-50">
                    <img src={pengurusForm.image} alt="Pengurus preview" className="h-32 w-auto object-cover rounded-xl shadow-inner" />
                  </div>
                )}

                <div className="flex gap-2">
                  <button type="submit" className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow transition-all">
                    {editingPengurusId ? 'Simpan Perubahan' : 'Daftarkan Pengurus'}
                  </button>
                  {editingPengurusId && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setEditingPengurusId(null);
                        setPengurusForm({ name: '', role: '', period: '2025 - 2030', image: '' });
                      }}
                      className="py-2.5 px-4 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-bold"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              {/* List of Pengurus (7 cols) */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">Daftar Kepengurusan Aktif</h3>
                
                {pengurus.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {pengurus.map((p) => (
                      <div key={p.id} className="flex items-center gap-3 p-3 border border-slate-100 rounded-2xl hover:bg-slate-50/50 transition-colors">
                        <img src={p.image} alt={p.name} className="h-14 w-14 object-cover rounded-xl border bg-slate-50 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-extrabold text-slate-900 text-xs truncate">{p.name}</h4>
                          <p className="text-blue-600 text-[10px] font-bold uppercase mt-0.5 tracking-wider truncate">{p.role}</p>
                          <p className="text-slate-400 text-[10px] font-mono mt-1">Bakti: {p.period}</p>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <button 
                            onClick={() => {
                              setEditingPengurusId(p.id);
                              setPengurusForm(p);
                            }}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button 
                            onClick={() => handlePengurusDelete(p.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 font-medium">Belum ada pengurus terdaftar.</p>
                )}
              </div>
            </div>
          )}

          {/* ==================== 6. BERITA PGRI ==================== */}
          {activeMenu === 'news' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* News Form (5 cols) */}
              <form onSubmit={handleNewsSubmit} className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">
                  {editingNewsId ? 'Edit Artikel Berita' : 'Tulis Berita Baru'}
                </h3>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Judul Berita</label>
                  <input 
                    type="text" 
                    required
                    value={newsForm.title || ''}
                    onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Kategori Berita</label>
                    <select 
                      required
                      value={newsForm.categoryId || ''}
                      onChange={(e) => setNewsForm({ ...newsForm, categoryId: e.target.value })}
                      className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                    >
                      <option value="">-- Pilih Kategori --</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Gambar Sampul Berita (PC)</label>
                    <div className="mt-3">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, ['png', 'jpg', 'jpeg'], 3, (url) => setNewsForm({ ...newsForm, image: url }))}
                        className="hidden" 
                        id="upload-news-file"
                      />
                      <label htmlFor="upload-news-file" className="px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-800 transition-colors inline-flex items-center gap-1 shadow">
                        <Upload className="h-3.5 w-3.5" /> Pilih File
                      </label>
                    </div>
                  </div>
                </div>

                {newsForm.image && (
                  <div className="border p-2 rounded-xl bg-slate-50">
                    <img src={newsForm.image} alt="Cover preview" className="h-28 w-full object-cover rounded-lg" />
                  </div>
                )}

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Konten / Isi Artikel Lengkap</label>
                  <textarea 
                    rows={8}
                    required
                    value={newsForm.content || ''}
                    onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none whitespace-pre-line"
                    placeholder="Tuliskan berita lengkap di sini..."
                  />
                </div>

                <div className="flex gap-2">
                  <button type="submit" className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow transition-all">
                    {editingNewsId ? 'Simpan Perubahan' : 'Terbitkan Artikel'}
                  </button>
                  {editingNewsId && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setEditingNewsId(null);
                        setNewsForm({ title: '', image: '', content: '', categoryId: '' });
                      }}
                      className="py-2.5 px-4 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-bold"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              {/* News list (7 cols) */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">Arsip Berita Terbit</h3>
                
                {news.length > 0 ? (
                  <div className="space-y-4">
                    {news.map((item) => {
                      const cName = categories.find(c => c.id === item.categoryId)?.name || 'Pendidikan';
                      return (
                        <div key={item.id} className="flex items-start gap-4 p-4 border border-slate-100 rounded-2xl hover:bg-slate-50/50 transition-colors">
                          <img src={item.image} alt={item.title} className="h-16 w-24 object-cover rounded-lg border bg-slate-50 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-extrabold text-slate-900 text-sm line-clamp-1">{item.title}</h4>
                            <p className="text-slate-400 text-[10px] font-mono mt-0.5">{item.dateStr} | Kategori: <span className="text-blue-600 font-bold font-sans">{cName}</span></p>
                            <p className="text-slate-500 text-xs mt-1.5 line-clamp-2 leading-relaxed">{item.content}</p>
                          </div>
                          
                          <div className="flex flex-col gap-1">
                            <button 
                              onClick={() => {
                                setEditingNewsId(item.id);
                                setNewsForm(item);
                              }}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleNewsDelete(item.id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 font-medium">Belum ada berita terbit.</p>
                )}
              </div>
            </div>
          )}

          {/* ==================== 7. KATEGORI BERITA ==================== */}
          {activeMenu === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form onSubmit={handleCategorySubmit} className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">
                  {editingCategoryId ? 'Edit Kategori' : 'Tambah Kategori Berita'}
                </h3>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama Kategori</label>
                  <input 
                    type="text" 
                    required
                    value={categoryForm.name || ''}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                    placeholder="Contoh: Pengumuman"
                  />
                </div>

                <div className="flex gap-2">
                  <button type="submit" className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow transition-all">
                    Simpan Kategori
                  </button>
                  {editingCategoryId && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setEditingCategoryId(null);
                        setCategoryForm({ name: '' });
                      }}
                      className="py-2.5 px-4 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-bold"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">Kategori Terdaftar</h3>
                {categories.length > 0 ? (
                  <div className="space-y-3">
                    {categories.map((c) => (
                      <div key={c.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-2xl hover:bg-slate-50/50">
                        <div>
                          <span className="font-extrabold text-slate-900 text-sm">{c.name}</span>
                          <span className="text-[10px] font-mono font-bold text-slate-400 ml-4">Slug: {c.slug}</span>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => { setEditingCategoryId(c.id); setCategoryForm(c); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleCategoryDelete(c.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 font-medium">Belum ada kategori terdaftar.</p>
                )}
              </div>
            </div>
          )}

          {/* ==================== 8. GALERI MEDIA ==================== */}
          {activeMenu === 'galleries' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form onSubmit={handleGallerySubmit} className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">
                  {editingGalleryId ? 'Edit Media Galeri' : 'Tambah Media Galeri'}
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Jenis Media</label>
                    <select 
                      value={galleryForm.type || 'photo'}
                      onChange={(e) => setGalleryForm({ ...galleryForm, type: e.target.value as 'photo' | 'video' })}
                      className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                    >
                      <option value="photo">Foto (Gambar)</option>
                      <option value="video">Video YouTube</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama Album</label>
                    <input 
                      type="text" 
                      value={galleryForm.album || 'Umum'}
                      onChange={(e) => setGalleryForm({ ...galleryForm, album: e.target.value })}
                      className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama / Judul Media</label>
                  <input 
                    type="text" 
                    required
                    value={galleryForm.name || ''}
                    onChange={(e) => setGalleryForm({ ...galleryForm, name: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                  />
                </div>

                {galleryForm.type === 'photo' ? (
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block font-sans">Unggah Gambar (PC)</label>
                    <div className="mt-3 flex items-center gap-4">
                      {galleryForm.url && (
                        <img src={galleryForm.url} alt="Gallery preview" className="h-16 w-16 object-cover rounded-lg border bg-slate-50" />
                      )}
                      <div className="flex-1">
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, ['jpg', 'jpeg', 'png', 'gif'], 5, (url) => setGalleryForm({ ...galleryForm, url }))}
                          className="hidden" 
                          id="upload-gallery-file"
                        />
                        <label htmlFor="upload-gallery-file" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 shadow">
                          <Upload className="h-3.5 w-3.5" /> Unggah Gambar
                        </label>
                        <p className="text-[10px] text-slate-400 mt-1">Hanya format JPG, JPEG, PNG, GIF. Maksimal 5MB.</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Tautan Video YouTube (URL)</label>
                    <input 
                      type="url" 
                      required
                      value={galleryForm.url || ''}
                      onChange={(e) => setGalleryForm({ ...galleryForm, url: e.target.value })}
                      className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none font-mono"
                      placeholder="Contoh: https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Kami otomatis memperbaiki pemutar YouTube agar terhubung sempurna.</p>
                  </div>
                )}

                <div className="flex gap-2">
                  <button type="submit" className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow transition-all">
                    Simpan Galeri
                  </button>
                  {editingGalleryId && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setEditingGalleryId(null);
                        setGalleryForm({ type: 'photo', name: '', url: '', album: 'Umum' });
                      }}
                      className="py-2.5 px-4 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-bold"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">Arsip Dokumentasi Galeri</h3>
                {galleries.length > 0 ? (
                  <div className="grid grid-cols-2 gap-4">
                    {galleries.map((g) => (
                      <div key={g.id} className="p-3 border border-slate-100 rounded-2xl hover:bg-slate-50/50 flex gap-3 items-center">
                        {g.type === 'photo' ? (
                          <img src={g.url} alt={g.name} className="h-12 w-16 object-cover rounded border" />
                        ) : (
                          <div className="h-12 w-16 bg-red-100 text-red-600 flex items-center justify-center rounded border font-bold text-[10px]">
                            VIDEO
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-extrabold text-slate-900 text-xs truncate">{g.name}</h4>
                          <span className="text-[10px] text-slate-400 block font-mono">Album: {g.album}</span>
                        </div>
                        <div className="flex gap-0.5">
                          <button onClick={() => { setEditingGalleryId(g.id); setGalleryForm(g); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => handleGalleryDelete(g.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 font-medium">Belum ada media galeri.</p>
                )}
              </div>
            </div>
          )}

          {/* ==================== 9. AGENDA KEGIATAN ==================== */}
          {activeMenu === 'agendas' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form onSubmit={handleAgendaSubmit} className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">
                  {editingAgendaId ? 'Edit Agenda' : 'Tambah Agenda Kegiatan'}
                </h3>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama / Judul Kegiatan</label>
                  <input 
                    type="text" 
                    required
                    value={agendaForm.title || ''}
                    onChange={(e) => setAgendaForm({ ...agendaForm, title: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Tanggal</label>
                    <input 
                      type="date" 
                      required
                      value={agendaForm.date || ''}
                      onChange={(e) => setAgendaForm({ ...agendaForm, date: e.target.value })}
                      className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Waktu</label>
                    <input 
                      type="text" 
                      required
                      value={agendaForm.time || '08:00 - selesai'}
                      onChange={(e) => setAgendaForm({ ...agendaForm, time: e.target.value })}
                      className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Tempat Pelaksanaan</label>
                  <input 
                    type="text" 
                    required
                    value={agendaForm.location || ''}
                    onChange={(e) => setAgendaForm({ ...agendaForm, location: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                    placeholder="Contoh: Aula PGRI"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Deskripsi Singkat</label>
                  <textarea 
                    rows={3}
                    value={agendaForm.description || ''}
                    onChange={(e) => setAgendaForm({ ...agendaForm, description: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none resize-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button type="submit" className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow transition-all">
                    Simpan Agenda
                  </button>
                  {editingAgendaId && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setEditingAgendaId(null);
                        setAgendaForm({ title: '', date: '', time: '', location: '', description: '' });
                      }}
                      className="py-2.5 px-4 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-bold"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">Agenda Terdaftar</h3>
                {agendas.length > 0 ? (
                  <div className="space-y-4">
                    {agendas.map((item) => (
                      <div key={item.id} className="p-4 border border-slate-100 rounded-2xl hover:bg-slate-50/50 flex justify-between items-start">
                        <div>
                          <h4 className="font-extrabold text-slate-900 text-sm leading-tight">{item.title}</h4>
                          <p className="text-slate-400 text-[10px] font-mono mt-1">{item.date} | {item.time} | Lokasi: {item.location}</p>
                          <p className="text-slate-500 text-xs mt-2">{item.description}</p>
                        </div>
                        <div className="flex gap-1 shrink-0 ml-4">
                          <button onClick={() => { setEditingAgendaId(item.id); setAgendaForm(item); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleAgendaDelete(item.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 font-medium">Belum ada agenda organisasi.</p>
                )}
              </div>
            </div>
          )}

          {/* ==================== 10. DOWNLOAD DOKUMEN ==================== */}
          {activeMenu === 'downloads' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form onSubmit={handleDownloadSubmit} className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">
                  {editingDownloadId ? 'Edit Dokumen' : 'Unggah Dokumen Baru'}
                </h3>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama / Judul Dokumen</label>
                  <input 
                    type="text" 
                    required
                    value={downloadForm.title || ''}
                    onChange={(e) => setDownloadForm({ ...downloadForm, title: e.target.value })}
                    className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Format Dokumen</label>
                    <select 
                      value={downloadForm.fileType || 'PDF'}
                      onChange={(e) => setDownloadForm({ ...downloadForm, fileType: e.target.value as any })}
                      className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:bg-white w-full outline-none"
                    >
                      <option value="PDF">PDF Document</option>
                      <option value="DOC">Word (DOC/DOCX)</option>
                      <option value="XLS">Excel (XLS/XLSX)</option>
                      <option value="ZIP">Archive (ZIP/RAR)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block font-sans">Pilih Berkas PC</label>
                    <div className="mt-3">
                      <input 
                        type="file" 
                        // supports all extensions asked
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,.rar"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const sizeStr = file.size > 1024 * 1024 
                              ? (file.size / (1024 * 1024)).toFixed(1) + ' MB' 
                              : (file.size / 1024).toFixed(0) + ' KB';
                            handleFileUpload(e, ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'zip', 'rar'], 15, (url) => {
                              setDownloadForm({ ...downloadForm, url, size: sizeStr });
                            });
                          }
                        }}
                        className="hidden" 
                        id="upload-doc-file"
                      />
                      <label htmlFor="upload-doc-file" className="px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-800 transition-colors inline-flex items-center gap-1 shadow">
                        <Upload className="h-3.5 w-3.5" /> Unggah File
                      </label>
                    </div>
                  </div>
                </div>

                {downloadForm.url && (
                  <div className="p-3 border rounded-xl bg-slate-50 font-mono text-[11px] break-all">
                    File Terunggah: <span className="font-bold text-blue-600">{downloadForm.url}</span> ({downloadForm.size})
                  </div>
                )}

                <div className="flex gap-2">
                  <button type="submit" className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow transition-all">
                    Simpan Berkas
                  </button>
                  {editingDownloadId && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setEditingDownloadId(null);
                        setDownloadForm({ title: '', fileType: 'PDF', url: '', size: '' });
                      }}
                      className="py-2.5 px-4 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-bold"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">Arsip Berkas Unduhan</h3>
                {downloads.length > 0 ? (
                  <div className="space-y-3">
                    {downloads.map((item) => (
                      <div key={item.id} className="p-3 border border-slate-100 rounded-2xl hover:bg-slate-50/50 flex justify-between items-center">
                        <div>
                          <span className="font-extrabold text-slate-900 text-sm">{item.title}</span>
                          <span className="text-[10px] text-slate-400 font-mono ml-4 px-2 py-0.5 rounded bg-slate-100 font-bold">{item.fileType} | {item.size}</span>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <button onClick={() => { setEditingDownloadId(item.id); setDownloadForm(item); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDownloadDelete(item.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 font-medium">Belum ada berkas unduhan terdaftar.</p>
                )}
              </div>
            </div>
          )}

          {/* ==================== 11. CONTACT MESSAGES ==================== */}
          {activeMenu === 'contacts' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
              <h3 className="text-lg font-bold border-l-4 border-amber-400 pl-3 text-slate-900">Pesan Hubungi Kami dari Pengunjung</h3>
              {contacts.length > 0 ? (
                <div className="space-y-4">
                  {contacts.map((msg) => (
                    <div key={msg.id} className="p-4 border border-slate-100 rounded-2xl hover:bg-slate-50/50 space-y-3 relative">
                      <button 
                        onClick={() => handleContactDelete(msg.id)}
                        className="absolute top-4 right-4 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Hapus Pesan"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>

                      <div className="space-y-1">
                        <h4 className="font-extrabold text-slate-900 text-sm">{msg.subject || 'Hubungi Kami'}</h4>
                        <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] font-mono font-semibold text-slate-400">
                          <span>Oleh: {msg.name}</span>
                          <span>Email: {msg.email || '-'}</span>
                          <span>Tanggal: {msg.date}</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border whitespace-pre-line text-justify">
                        {msg.message}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400 font-medium">Belum ada pesan masuk dari pengunjung website.</p>
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
