export interface User {
  id: string;
  username: string;
  passwordHash: string;
}

export interface Slider {
  id: string;
  title: string;
  subtitle: string;
  image: string; // upload URL or Base64
  link?: string;
  active: boolean;
}

export interface Profile {
  id: string;
  history: string;
  welcomeMessage: string;
  welcomeImage: string;
  welcomeName: string;
  welcomeRole: string;
  vision: string;
  mission: string[]; // array of missions
}

export interface News {
  id: string;
  title: string;
  image: string;
  content: string;
  categoryId: string;
  createdAt: string;
  dateStr: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Gallery {
  id: string;
  type: 'photo' | 'video';
  name: string;
  url: string; // direct URL for photo, YouTube URL/embed for video
  album: string;
}

export interface Agenda {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
}

export interface Download {
  id: string;
  title: string;
  fileType: 'PDF' | 'DOC' | 'XLS' | 'ZIP';
  url: string; // Local storage file URL
  size: string;
  date: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
}

export interface Setting {
  id: string;
  siteName: string;
  logo: string;
  favicon: string;
  address: string;
  email: string;
  phone: string;
  whatsapp: string;
  facebook: string;
  instagram: string;
  youtube: string;
  footer: string;
  copyright: string;
  seoTitle: string;
  seoDescription: string;
  metaKeywords: string;
  navbarColor: string; // e.g., 'blue', 'slate', 'yellow', 'indigo'
}

export interface DashboardStats {
  newsCount: number;
  agendaCount: number;
  galleryCount: number;
  downloadCount: number;
  pengurusCount: number;
  visitorCount: number; // dummy
}

export interface Pengurus {
  id: string;
  name: string;
  role: string;
  period: string; // e.g. "2020-2025"
  image: string;
}

export interface Anggota {
  id: string;
  nama: string;
  nip: string;
  nik: string;
  npa: string;
  sekolah: string;
  status: 'Aktif' | 'Tidak Aktif';
  fotoKta?: string;
  kepegawaian: 'PNS' | 'PPPK' | 'Non-ASN / Honorer';
}

