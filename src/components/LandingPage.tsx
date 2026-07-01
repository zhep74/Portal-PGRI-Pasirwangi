import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Swal from 'sweetalert2';
import { 
  Menu, X, ChevronLeft, ChevronRight, BookOpen, Calendar, 
  Download as DlIcon, Phone, Mail, MapPin, Award, Search, 
  FileText, ExternalLink, Play, Eye, MessageSquare, Send,
  Facebook, Instagram, Youtube, Users, Printer, Image as ImageIcon
} from 'lucide-react';
import { 
  Slider, Profile, News, Category, Gallery, Agenda, Download, Setting, Pengurus, Anggota 
} from '../types';

interface LandingPageProps {
  onGoToLogin: () => void;
}

export default function LandingPage({ onGoToLogin }: LandingPageProps) {
  // Database States
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [pengurus, setPengurus] = useState<Pengurus[]>([]);
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [downloads, setDownloads] = useState<Download[]>([]);
  const [settings, setSettings] = useState<Setting | null>(null);
  const [anggota, setAnggota] = useState<Anggota[]>([]);

  // UI States
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSliderIndex, setActiveSliderIndex] = useState(0);
  const [newsSearch, setNewsSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [galleryTab, setGalleryTab] = useState<'all' | 'photo' | 'video'>('all');
  const [activeNewsPage, setActiveNewsPage] = useState(1);
  const newsPerPage = 3;
  const [activeDocTab, setActiveDocTab] = useState<'anggota' | 'dokumen'>('anggota');
  const [anggotaSearch, setAnggotaSearch] = useState('');
  const [anggotaKepegawaianFilter, setAnggotaKepegawaianFilter] = useState('all');
  const [activeAnggotaPage, setActiveAnggotaPage] = useState(1);
  const anggotaPerPage = 5;

  // Modals States
  const [selectedNews, setSelectedNews] = useState<News | null>(null);
  const [zoomedImage, setZoomedImage] = useState<{ src: string; title: string } | null>(null);
  const [activeVideoUrl, setActiveVideoUrl] = useState<{ src: string; title: string } | null>(null);
  const [selectedPengurus, setSelectedPengurus] = useState<Pengurus | null>(null);
  const [selectedKtaAnggota, setSelectedKtaAnggota] = useState<Anggota | null>(null);
  const [selectedPdfDownload, setSelectedPdfDownload] = useState<Download | null>(null);

  // Scroller ref for pengurus slider
  const pengurusContainerRef = useRef<HTMLDivElement>(null);

  const scrollPengurus = (direction: 'left' | 'right') => {
    if (pengurusContainerRef.current) {
      const { scrollLeft, clientWidth } = pengurusContainerRef.current;
      const scrollAmount = clientWidth > 640 ? 400 : 280; // Adaptive scroll width
      pengurusContainerRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Contact Form State
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);

  // Loading state
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLandingData();
  }, []);

  const fetchLandingData = async () => {
    try {
      const [
        slidersRes, profileRes, categoriesRes, newsRes, 
        pengurusRes, galleriesRes, agendasRes, downloadsRes, settingsRes, anggotaRes
      ] = await Promise.all([
        fetch('/api/sliders').then(res => res.json()),
        fetch('/api/profile').then(res => res.json()),
        fetch('/api/categories').then(res => res.json()),
        fetch('/api/news').then(res => res.json()),
        fetch('/api/pengurus').then(res => res.json()),
        fetch('/api/galleries').then(res => res.json()),
        fetch('/api/agendas').then(res => res.json()),
        fetch('/api/downloads').then(res => res.json()),
        fetch('/api/settings').then(res => res.json()),
        fetch('/api/anggota').then(res => res.json())
      ]);

      setSliders(slidersRes.filter((s: Slider) => s.active));
      setProfile(profileRes);
      setCategories(categoriesRes);
      setNews(newsRes);
      setPengurus(pengurusRes);
      setGalleries(galleriesRes);
      setAgendas(agendasRes);
      setDownloads(downloadsRes);
      setSettings(settingsRes);
      setAnggota(anggotaRes || []);
    } catch (err) {
      console.error('Gagal mengambil data landing page:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Slider auto slide
  useEffect(() => {
    if (sliders.length <= 1) return;
    const interval = setInterval(() => {
      setActiveSliderIndex(prev => (prev + 1) % sliders.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [sliders]);

  // Handle Contact Form Submit
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.message) {
      Swal.fire({
        icon: 'warning',
        title: 'Harap Lengkapi',
        text: 'Nama dan Pesan wajib diisi!',
        confirmButtonColor: '#1d4ed8'
      });
      return;
    }

    setIsSubmittingContact(true);
    try {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });
      if (!response.ok) throw new Error('Gagal mengirim pesan');

      Swal.fire({
        icon: 'success',
        title: 'Pesan Terkirim',
        text: 'Terima kasih! Pesan Anda berhasil dikirim ke pengurus PGRI.',
        confirmButtonColor: '#16a34a'
      });
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Pengiriman Gagal',
        text: 'Terjadi kesalahan saat mengirim pesan. Coba lagi nanti.',
        confirmButtonColor: '#dc2626'
      });
    } finally {
      setIsSubmittingContact(false);
    }
  };

  // Extract YouTube Video ID safely
  const getYouTubeVideoId = (url: string): string => {
    if (!url) return '';
    let videoId = '';
    // Support shorts, watch, embed, v, vi, mobile and standard URLs
    const regExp = /^.*(?:(?:youtu\.be\/|v\/|vi\/|u\/\w\/|embed\/|shorts\/)|(?:(?:watch)?\?v(?:i)?=|\&v(?:i)?=))([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[1] && match[1].length === 11) {
      videoId = match[1];
    } else {
      const fallbackReg = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
      const fallbackMatch = url.match(fallbackReg);
      if (fallbackMatch && fallbackMatch[1]) {
        videoId = fallbackMatch[1];
      }
    }
    return videoId;
  };

  // YouTube Link converter to prevent Embed Connection refused
  const getYouTubeEmbedUrl = (url: string): string => {
    const videoId = getYouTubeVideoId(url);
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center">
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <img src="https://upload.wikimedia.org/wikipedia/commons/d/dd/Logo_PGRI.png" alt="PGRI" className="absolute w-8 h-8 object-contain" />
        </div>
        <p className="mt-4 text-slate-600 font-semibold animate-pulse">Memuat Website PGRI Pasirwangi...</p>
      </div>
    );
  }

  // Theme configuration based on settings
  const themeColor = settings?.navbarColor || 'blue';
  const themeClasses = {
    bg: themeColor === 'blue' ? 'bg-[#1E3A8A]' : themeColor === 'slate' ? 'bg-slate-700' : themeColor === 'yellow' ? 'bg-amber-500' : 'bg-[#1E3A8A]',
    hoverBg: themeColor === 'blue' ? 'hover:bg-blue-800' : themeColor === 'slate' ? 'hover:bg-slate-800' : themeColor === 'yellow' ? 'hover:bg-amber-600' : 'hover:bg-blue-800',
    text: themeColor === 'blue' ? 'text-[#1E3A8A]' : themeColor === 'slate' ? 'text-slate-700' : themeColor === 'yellow' ? 'text-amber-600' : 'text-[#1E3A8A]',
    border: themeColor === 'blue' ? 'border-[#1E3A8A]' : themeColor === 'slate' ? 'border-slate-700' : themeColor === 'yellow' ? 'border-amber-500' : 'border-[#1E3A8A]',
    accentBg: 'bg-yellow-400 hover:bg-yellow-500 text-slate-950', // Yellow accent standard for PGRI
  };

  // Filter News
  const filteredNews = news.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(newsSearch.toLowerCase()) || 
                          item.content.toLowerCase().includes(newsSearch.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // News Pagination
  const totalNewsPages = Math.ceil(filteredNews.length / newsPerPage);
  const paginatedNews = filteredNews.slice((activeNewsPage - 1) * newsPerPage, activeNewsPage * newsPerPage);

  // Filter Gallery
  const filteredGalleries = galleries.filter(g => {
    if (galleryTab === 'all') return true;
    return g.type === galleryTab;
  });

  // Filter Anggota
  const filteredAnggota = anggota.filter(item => {
    const matchesSearch = 
      item.nama.toLowerCase().includes(anggotaSearch.toLowerCase()) ||
      (item.npa && item.npa.toLowerCase().includes(anggotaSearch.toLowerCase())) ||
      (item.sekolah && item.sekolah.toLowerCase().includes(anggotaSearch.toLowerCase())) ||
      (item.nip && item.nip.toLowerCase().includes(anggotaSearch.toLowerCase())) ||
      (item.nik && item.nik.toLowerCase().includes(anggotaSearch.toLowerCase()));
    const matchesKepegawaian = 
      anggotaKepegawaianFilter === 'all' || 
      item.kepegawaian === anggotaKepegawaianFilter;
    return matchesSearch && matchesKepegawaian;
  });

  // Anggota Pagination
  const totalAnggotaPages = Math.ceil(filteredAnggota.length / anggotaPerPage);
  const paginatedAnggota = filteredAnggota.slice(
    (activeAnggotaPage - 1) * anggotaPerPage, 
    activeAnggotaPage * anggotaPerPage
  );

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
      window.open(url, '_blank');
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 font-sans selection:bg-yellow-400 selection:text-slate-900 scroll-smooth">
      
      {/* 1. Header & Navigation (Precision desktop header, mobile friendly) */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            
            {/* Logo */}
            <a href="#" className="flex items-center gap-3 group">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-yellow-400 shadow-sm shrink-0">
                <img 
                  src={settings?.logo || '/uploads/logo-pgri.png'} 
                  alt="Logo PGRI" 
                  className="h-8 w-auto object-contain group-hover:scale-110 transition-transform"
                  onError={(e) => {
                    e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/d/dd/Logo_PGRI.png";
                  }}
                />
              </div>
              <div>
                <span className="block text-base font-black text-[#1E3A8A] leading-tight">
                  {settings?.siteName || 'PGRI Pasirwangi'}
                </span>
                <span className="block text-[10px] font-extrabold text-yellow-600 uppercase tracking-widest mt-0.5">
                  Kec. Pasirwangi
                </span>
              </div>
            </a>

            {/* Desktop Menu */}
            <nav className="hidden lg:flex items-center gap-1">
              <a href="#beranda" className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors">Beranda</a>
              <a href="#profil" className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors">Profil</a>
              <a href="#kepengurusan" className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors">Pengurus</a>
              <a href="#berita" className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors">Berita</a>
              <a href="#galeri" className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors">Galeri</a>
              <a href="#agenda" className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors">Agenda</a>
              <a href="#download" className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors">Dokumen</a>
              <a href="#kontak" className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors">Kontak</a>
            </nav>

            {/* Mobile Menu Button */}
            <div className="lg:hidden flex items-center">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-slate-600 hover:text-slate-900 p-2 focus:outline-none"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-t border-slate-100 overflow-hidden shadow-inner"
            >
              <div className="px-4 pt-2 pb-6 space-y-2">
                <a 
                  href="#beranda" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                >
                  Beranda
                </a>
                <a 
                  href="#profil" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                >
                  Profil & Visi Misi
                </a>
                <a 
                  href="#kepengurusan" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                >
                  Kepengurusan
                </a>
                <a 
                  href="#berita" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                >
                  Berita PGRI
                </a>
                <a 
                  href="#galeri" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                >
                  Galeri
                </a>
                <a 
                  href="#agenda" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                >
                  Agenda Kegiatan
                </a>
                <a 
                  href="#download" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                >
                  Download Dokumen
                </a>
                <a 
                  href="#kontak" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                >
                  Kontak Kami
                </a>
                <div className="pt-4 border-t border-slate-100">
                  <button 
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onGoToLogin();
                    }}
                    className={`w-full text-center py-3 px-4 rounded-xl font-semibold text-white shadow ${themeClasses.bg} ${themeClasses.hoverBg}`}
                  >
                    Masuk Admin Panel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 2. Hero Slider (Fully dynamic banner slider) */}
      <section id="beranda" className="relative h-[450px] sm:h-[550px] md:h-[620px] bg-slate-900 overflow-hidden">
        {sliders.length > 0 ? (
          <div className="relative w-full h-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSliderIndex}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="absolute inset-0 w-full h-full"
              >
                {/* Background image */}
                <div 
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url('${sliders[activeSliderIndex].image}')` }}
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/60 to-transparent" />
                
                {/* Content Container */}
                <div className="absolute inset-0 flex items-center">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                    <div className="max-w-2xl text-white">
                      <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                        className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight"
                      >
                        {sliders[activeSliderIndex].title}
                      </motion.h1>
                      <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.5 }}
                        className="mt-4 text-base sm:text-lg text-slate-200"
                      >
                        {sliders[activeSliderIndex].subtitle}
                      </motion.p>
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6, duration: 0.5 }}
                        className="mt-8 flex flex-wrap gap-4"
                      >
                        <a 
                          href={sliders[activeSliderIndex].link || "#profil"} 
                          className={`px-6 py-3 rounded-full text-sm font-semibold shadow-lg transition-all ${themeClasses.accentBg} hover:scale-105`}
                        >
                          Selengkapnya
                        </a>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Slider Navigation Arrows */}
            {sliders.length > 1 && (
              <>
                <button 
                  onClick={() => setActiveSliderIndex(prev => (prev - 1 + sliders.length) % sliders.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-sm transition-colors z-10"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button 
                  onClick={() => setActiveSliderIndex(prev => (prev + 1) % sliders.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-sm transition-colors z-10"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>

                {/* Indicators */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                  {sliders.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSliderIndex(idx)}
                      className={`h-2.5 rounded-full transition-all ${idx === activeSliderIndex ? 'w-8 bg-amber-400' : 'w-2.5 bg-white/50'}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-white text-center px-4">
            <div>
              <h1 className="text-4xl font-extrabold">{settings?.siteName || 'PGRI Pasirwangi'}</h1>
              <p className="mt-2 text-slate-300">Website Resmi Cabang Kecamatan Pasirwangi, Kabupaten Garut</p>
            </div>
          </div>
        )}
      </section>

      {/* 3. Profil Section (History, Welcome speech & Visi Misi) */}
      <section id="profil" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Sambutan & Sejarah Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
            
            {/* Left side: Sambutan Ketua */}
            <div className="lg:col-span-5 bg-slate-50 rounded-3xl p-8 border border-slate-100 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-10 -mt-10" />
              <div className="relative">
                <h3 className="text-xl font-bold text-slate-900 border-l-4 border-amber-400 pl-3">
                  Sambutan Ketua Cabang
                </h3>
                <div className="mt-6 flex flex-col items-center">
                  <div className="relative group">
                    <div className="absolute inset-0 bg-blue-600 rounded-2xl rotate-3 scale-102 group-hover:rotate-1 transition-transform opacity-10" />
                    <img 
                      src={profile?.welcomeImage || '/uploads/ketua.png'} 
                      alt={profile?.welcomeName || 'Ketua PGRI'} 
                      className="relative rounded-2xl w-48 h-48 object-cover border-2 border-white shadow-md"
                      onClick={() => setZoomedImage({ src: profile?.welcomeImage || '/uploads/ketua.png', title: profile?.welcomeName || 'Ketua Cabang' })}
                    />
                    <div className="absolute bottom-2 right-2 bg-slate-900/80 backdrop-blur-sm p-1.5 rounded-lg text-white hover:bg-slate-900 transition-colors cursor-pointer">
                      <Eye className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-center mt-4">
                    <h4 className="font-extrabold text-slate-900 text-lg">{profile?.welcomeName || 'Asep Akon, S.Pd'}</h4>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">{profile?.welcomeRole || 'Ketua Cabang'}</p>
                  </div>
                </div>
                <p className="mt-6 text-slate-600 text-sm leading-relaxed italic text-justify">
                  "{profile?.welcomeMessage || 'Selamat datang di website resmi Cabang PGRI Kecamatan Pasirwangi.'}"
                </p>
              </div>
            </div>

            {/* Right side: Sejarah & Visi Misi */}
            <div className="lg:col-span-7 space-y-12">
              <div>
                <span className="text-sm font-bold text-blue-600 uppercase tracking-widest block mb-2">PROFIL UTAMA</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Sejarah Cabang PGRI Kecamatan Pasirwangi
                </h2>
                <div className="mt-6 h-1 w-20 bg-amber-400 rounded" />
                <p className="mt-6 text-slate-600 leading-relaxed text-justify">
                  {profile?.history || 'Persatuan Guru Republik Indonesia (PGRI) Cabang Kecamatan Pasirwangi berdiri sebagai wadah perjuangan, pengabdian, dan kemitraan para guru...'}
                </p>
              </div>

              {/* Visi Misi Sub-box */}
              <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/5 rounded-full -mr-20 -mt-20" />
                <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Visi */}
                  <div className="space-y-4">
                    <div className="inline-flex p-3 rounded-2xl bg-amber-400/10 text-amber-400">
                      <Award className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold">Visi Organisasi</h3>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {profile?.vision || 'Terwujudnya PGRI sebagai organisasi profesi terpercaya, dinamis, dan berwibawa...'}
                    </p>
                  </div>

                  {/* Misi */}
                  <div className="space-y-4">
                    <div className="inline-flex p-3 rounded-2xl bg-blue-500/10 text-blue-400">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold">Misi Utama</h3>
                    <ul className="text-slate-300 text-xs space-y-2.5">
                      {profile?.mission && profile.mission.length > 0 ? (
                        profile.mission.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))
                      ) : (
                        <li>Misi belum diisi.</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 4. Kepengurusan Section (Sleek slider with circular images & detail modal preview) */}
      <section id="kepengurusan" className="py-24 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div className="max-w-2xl">
              <span className="text-sm font-bold text-[#1E3A8A] uppercase tracking-widest">STRUKTUR ORGANISASI</span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2 tracking-tight">
                Kepengurusan Cabang PGRI Pasirwangi
              </h2>
              <div className="mt-4 h-1 w-16 bg-yellow-400 rounded" />
              <p className="text-slate-500 mt-4">
                Susunan pengurus harian dan koordinator Cabang PGRI Kecamatan Pasirwangi masa bakti yang berjalan. Klik kartu untuk melihat profil lengkap.
              </p>
            </div>

            {/* Slider Navigation Buttons */}
            <div className="flex items-center gap-3 shrink-0">
              <button 
                onClick={() => scrollPengurus('left')}
                className="w-12 h-12 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-[#1E3A8A] hover:text-white hover:border-[#1E3A8A] shadow-sm transition-all cursor-pointer"
                title="Geser Kiri"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={() => scrollPengurus('right')}
                className="w-12 h-12 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-[#1E3A8A] hover:text-white hover:border-[#1E3A8A] shadow-sm transition-all cursor-pointer"
                title="Geser Kanan"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Slider Container */}
          <div 
            ref={pengurusContainerRef}
            className="flex overflow-x-auto gap-6 pb-8 pt-2 scroll-smooth snap-x snap-mandatory scrollbar-none select-none"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {pengurus.length === 0 ? (
              <div className="w-full text-center py-12 text-slate-400 font-medium">
                Belum ada data pengurus yang ditambahkan.
              </div>
            ) : (
              pengurus.map((p) => (
                <motion.div 
                  key={p.id}
                  whileHover={{ y: -6 }}
                  onClick={() => setSelectedPengurus(p)}
                  className="w-72 shrink-0 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col items-center text-center group transition-all cursor-pointer snap-start hover:shadow-md"
                >
                  {/* Circle medium photo shape */}
                  <div className="relative w-36 h-36 rounded-full overflow-hidden border-4 border-slate-100 group-hover:border-yellow-400 transition-all duration-300 shadow-inner bg-slate-50 shrink-0 mb-6">
                    <img 
                      src={p.image} 
                      alt={p.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1544717305-2782549b5136?w=400";
                      }}
                    />
                    {/* Circle overlay icon */}
                    <div className="absolute inset-0 bg-[#1E3A8A]/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="bg-white/90 backdrop-blur-xs p-2.5 rounded-full text-[#1E3A8A] shadow">
                        <Eye className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-base line-clamp-2 leading-snug group-hover:text-[#1E3A8A] transition-colors">{p.name}</h4>
                      <p className="text-xs font-bold text-yellow-600 uppercase tracking-wider mt-1.5">{p.role}</p>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 w-full">
                      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono">Periode {p.period}</p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Slider visual dot helper */}
          {pengurus.length > 0 && (
            <div className="text-center mt-4">
              <span className="text-xs text-slate-400 font-medium italic">Gunakan tombol panah atau geser ke kanan/kiri untuk melihat pengurus lainnya</span>
            </div>
          )}

        </div>
      </section>

      {/* 5. Berita Section (Full CRUD viewable, searches, pagination, category filtering) */}
      <section id="berita" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-sm font-bold text-blue-600 uppercase tracking-widest">KABAR TERKINI</span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">Berita & Informasi PGRI</h2>
              <div className="mt-3 h-1 w-12 bg-amber-400 rounded" />
            </div>

            {/* Search and Category Filters */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Category selector */}
              <select 
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setActiveNewsPage(1);
                }}
                className="bg-white text-slate-700 text-sm border border-slate-200 rounded-full px-4 py-2.5 outline-none focus:border-blue-500"
              >
                <option value="all">Semua Kategori</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              {/* Search box */}
              <div className="relative">
                <input 
                  type="text" 
                  value={newsSearch}
                  onChange={(e) => {
                    setNewsSearch(e.target.value);
                    setActiveNewsPage(1);
                  }}
                  className="bg-slate-50 text-slate-800 border border-slate-200 rounded-full pl-9 pr-4 py-2 text-sm outline-none focus:bg-white focus:border-blue-500 w-48 sm:w-64"
                  placeholder="Cari berita..."
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>
            </div>
          </div>

          {/* News List */}
          {filteredNews.length > 0 ? (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {paginatedNews.map((item) => {
                  const catName = categories.find(c => c.id === item.categoryId)?.name || 'Pendidikan';
                  return (
                    <motion.article 
                      key={item.id}
                      whileHover={{ y: -5 }}
                      className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full hover:shadow-md transition-all"
                    >
                      <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                        <img 
                          src={item.image} 
                          alt={item.title} 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600";
                          }}
                        />
                        <span className={`absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full text-white ${themeClasses.bg}`}>
                          {catName}
                        </span>
                      </div>
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <p className="text-xs font-mono text-slate-400 font-semibold">{item.dateStr}</p>
                          <h4 
                            onClick={() => setSelectedNews(item)}
                            className="text-lg font-bold text-slate-900 mt-2 line-clamp-2 hover:text-blue-600 cursor-pointer transition-colors"
                          >
                            {item.title}
                          </h4>
                          <p className="text-slate-600 text-sm mt-3 line-clamp-3 leading-relaxed">
                            {item.content}
                          </p>
                        </div>
                        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                          <button 
                            onClick={() => setSelectedNews(item)}
                            className="text-xs font-extrabold text-blue-600 uppercase tracking-widest flex items-center hover:text-blue-700 transition-colors"
                          >
                            Baca Selengkapnya →
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>

              {/* News Pagination UI */}
              {totalNewsPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-12">
                  <button 
                    disabled={activeNewsPage === 1}
                    onClick={() => setActiveNewsPage(prev => Math.max(1, prev - 1))}
                    className="p-2.5 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  {Array.from({ length: totalNewsPages }).map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveNewsPage(idx + 1)}
                      className={`h-10 w-10 rounded-full font-bold text-sm transition-all ${idx + 1 === activeNewsPage ? `${themeClasses.bg} text-white` : 'border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                  <button 
                    disabled={activeNewsPage === totalNewsPages}
                    onClick={() => setActiveNewsPage(prev => Math.min(totalNewsPages, prev + 1))}
                    className="p-2.5 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-100">
              <BookOpen className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-semibold">Tidak ada berita yang ditemukan.</p>
            </div>
          )}

        </div>
      </section>

      {/* 6. Galeri Section (Zoom photos, YouTube embed play iframe safely) */}
      <section id="galeri" className="py-24 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-sm font-bold text-blue-600 uppercase tracking-widest">GALERI KEGIATAN</span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">Dokumentasi Media</h2>
              <div className="mt-3 h-1 w-12 bg-amber-400 rounded" />
            </div>

            {/* Filter Tabs */}
            <div className="flex border border-slate-200 bg-white rounded-full p-1 self-start">
              <button 
                onClick={() => setGalleryTab('all')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${galleryTab === 'all' ? `${themeClasses.bg} text-white` : 'text-slate-600 hover:text-slate-950'}`}
              >
                Semua
              </button>
              <button 
                onClick={() => setGalleryTab('photo')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${galleryTab === 'photo' ? `${themeClasses.bg} text-white` : 'text-slate-600 hover:text-slate-950'}`}
              >
                Foto
              </button>
              <button 
                onClick={() => setGalleryTab('video')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${galleryTab === 'video' ? `${themeClasses.bg} text-white` : 'text-slate-600 hover:text-slate-950'}`}
              >
                Video YouTube
              </button>
            </div>
          </div>

          {/* Gallery Items */}
          {filteredGalleries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredGalleries.map((item) => (
                <motion.div 
                  key={item.id}
                  layout
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 group relative aspect-[4/3] cursor-pointer"
                >
                  {item.type === 'photo' ? (
                    <div className="w-full h-full relative overflow-hidden bg-slate-100">
                      <img 
                        src={item.url} 
                        alt={item.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.currentTarget.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500";
                        }}
                      />
                      <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-all flex flex-col justify-end p-4">
                        <span className="text-white text-sm font-extrabold">{item.name}</span>
                        <span className="text-amber-400 text-xs font-mono mt-1">Album: {item.album}</span>
                      </div>
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-slate-800">
                        Foto
                      </div>
                    </div>
                  ) : (
                    <div 
                      onClick={() => setActiveVideoUrl({ src: getYouTubeEmbedUrl(item.url), title: item.name })}
                      className="w-full h-full relative flex items-center justify-center bg-slate-950 group-hover:opacity-90"
                    >
                      {/* Video Thumbnail placeholder */}
                      <img 
                        src={getYouTubeVideoId(item.url) ? `https://img.youtube.com/vi/${getYouTubeVideoId(item.url)}/hqdefault.jpg` : "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=500"}
                        alt={item.name}
                        className="absolute inset-0 w-full h-full object-cover opacity-60"
                        onError={(e) => {
                          e.currentTarget.src = "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=500";
                        }}
                      />
                      <div className="relative z-10 h-14 w-14 rounded-full bg-red-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                        <Play className="h-6 w-6 fill-white ml-0.5" />
                      </div>
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 p-4">
                        <span className="text-white text-sm font-extrabold line-clamp-1">{item.name}</span>
                        <span className="text-red-400 text-xs font-mono mt-1">Video YouTube</span>
                      </div>
                    </div>
                  )}

                  {/* Direct photo click handler */}
                  {item.type === 'photo' && (
                    <div 
                      onClick={() => setZoomedImage({ src: item.url, title: item.name })}
                      className="absolute inset-0"
                    />
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
              <Users className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-semibold">Belum ada dokumentasi media.</p>
            </div>
          )}

        </div>
      </section>

      {/* 7. Agenda Section */}
      <section id="agenda" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-bold text-blue-600 uppercase tracking-widest">JADWAL ORGANISASI</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2 tracking-tight">
              Agenda Kegiatan Mendatang
            </h2>
            <div className="mt-4 h-1 w-16 bg-amber-400 mx-auto rounded" />
            <p className="text-slate-500 mt-4">
              Ikuti terus berbagai program peningkatan mutu guru, rapat kerja, dan aksi sosial PGRI Pasirwangi.
            </p>
          </div>

          {agendas.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {agendas.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-slate-50 border border-slate-100 rounded-3xl p-6 sm:p-8 flex gap-6 hover:shadow-md transition-shadow relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-2 h-full bg-blue-600" />
                  
                  {/* Date Icon Banner */}
                  <div className="text-center shrink-0">
                    <div className="bg-blue-600 text-white rounded-2xl p-3 h-20 w-20 flex flex-col items-center justify-center shadow-sm">
                      <span className="text-2xl font-extrabold leading-none">
                        {item.date ? item.date.split('-')[2] : '10'}
                      </span>
                      <span className="text-xs uppercase font-extrabold tracking-widest mt-1">
                        {item.date ? new Date(item.date).toLocaleString('id-ID', { month: 'short' }) : 'JUL'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-lg font-extrabold text-slate-900 leading-tight">
                      {item.title}
                    </h4>
                    
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> {item.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Play className="h-3.5 w-3.5" /> {item.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {item.location}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-100">
              <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-semibold">Tidak ada agenda kegiatan mendesak dalam waktu dekat.</p>
            </div>
          )}

        </div>
      </section>

      {/* 8. Download Section (Pusat Data & Berkas) */}
      <section id="download" className="py-24 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <span className="text-sm font-bold text-blue-600 uppercase tracking-widest">PORTAL INFORMASI & DATA</span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">Pusat Data Anggota & Berkas PGRI</h2>
              <div className="mt-3 h-1 w-12 bg-amber-400 rounded" />
              <p className="text-slate-500 mt-4 max-w-2xl">
                Akses database keanggotaan PGRI Pasirwangi secara transparan dan unduh berkas administrasi organisasi resmi.
              </p>
            </div>

            {/* Document / Data Tab Selector */}
            <div className="flex border border-slate-200 bg-white rounded-full p-1 shrink-0 self-start shadow-xs">
              <button 
                onClick={() => {
                  setActiveDocTab('anggota');
                  setActiveAnggotaPage(1);
                }}
                className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${activeDocTab === 'anggota' ? `${themeClasses.bg} text-white` : 'text-slate-600 hover:text-slate-950'}`}
              >
                <Users className="w-3.5 h-3.5" />
                Database Anggota ({anggota.length})
              </button>
              <button 
                onClick={() => setActiveDocTab('dokumen')}
                className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${activeDocTab === 'dokumen' ? `${themeClasses.bg} text-white` : 'text-slate-600 hover:text-slate-950'}`}
              >
                <FileText className="w-3.5 h-3.5" />
                Unduh Dokumen ({downloads.length})
              </button>
            </div>
          </div>

          {activeDocTab === 'anggota' ? (
            <div className="space-y-6">
              {/* Filter and Search for Members */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Filter Kepegawaian:</span>
                  {['all', 'PNS', 'PPPK', 'Non-ASN / Honorer'].map((f) => (
                    <button
                      key={f}
                      onClick={() => {
                        setAnggotaKepegawaianFilter(f);
                        setActiveAnggotaPage(1);
                      }}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                        anggotaKepegawaianFilter === f
                          ? `${themeClasses.bg} text-white ${themeClasses.border}`
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {f === 'all' ? 'Semua' : f}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-80">
                  <input
                    type="text"
                    value={anggotaSearch}
                    onChange={(e) => {
                      setAnggotaSearch(e.target.value);
                      setActiveAnggotaPage(1);
                    }}
                    placeholder="Cari nama, NPA, sekolah, atau NIP..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-full pl-10 pr-4 py-2.5 text-sm outline-none focus:bg-white focus:border-blue-500 text-slate-800"
                  />
                  <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                </div>
              </div>

              {/* Members Table */}
              {filteredAnggota.length > 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-16">No</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Nama Anggota</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">NPA PGRI</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Unit Kerja</th>
                          <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Kepegawaian</th>
                          <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">KTA PGRI</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {paginatedAnggota.map((a, idx) => (
                          <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 text-sm font-mono text-slate-500">
                              {(activeAnggotaPage - 1) * anggotaPerPage + idx + 1}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-50 text-[#1E3A8A] border border-blue-100 flex items-center justify-center font-bold text-sm">
                                  {a.nama.charAt(0)}
                                </div>
                                <div>
                                  <div className="font-extrabold text-slate-900 text-sm">{a.nama}</div>
                                  <div className="text-xs text-slate-400 font-mono mt-0.5">
                                    {a.nip ? `NIP. ${a.nip}` : a.nik ? `NIK. ${a.nik}` : 'Belum isi NIP/NIK'}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm font-mono text-slate-700">
                              {a.npa ? (
                                <span className="px-2.5 py-1 bg-slate-100 text-slate-800 rounded-md font-bold text-xs">{a.npa}</span>
                              ) : (
                                <span className="text-slate-400 italic text-xs">Belum ada NPA</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-700 font-medium">
                              {a.sekolah}
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide border ${
                                a.kepegawaian === 'PNS' 
                                  ? 'bg-blue-50 border-blue-200 text-blue-700' 
                                  : a.kepegawaian === 'PPPK' 
                                    ? 'bg-purple-50 border-purple-200 text-purple-700' 
                                    : 'bg-amber-50 border-amber-200 text-amber-700'
                              }`}>
                                {a.kepegawaian}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                a.status === 'Aktif' 
                                  ? 'bg-emerald-50 text-emerald-700' 
                                  : 'bg-slate-100 text-slate-500'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${a.status === 'Aktif' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                {a.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-center">
                              {a.fotoKta ? (
                                <button
                                  onClick={() => setSelectedKtaAnggota(a)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Lihat KTA
                                </button>
                              ) : (
                                <span className="text-slate-400 text-xs italic">Belum diunggah</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Table Footer info and pagination */}
                  <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                      Menampilkan {Math.min(filteredAnggota.length, (activeAnggotaPage - 1) * anggotaPerPage + 1)} - {Math.min(filteredAnggota.length, activeAnggotaPage * anggotaPerPage)} dari {filteredAnggota.length} Anggota Terdaftar
                    </span>

                    {totalAnggotaPages > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          disabled={activeAnggotaPage === 1}
                          onClick={() => setActiveAnggotaPage(prev => Math.max(1, prev - 1))}
                          className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        {Array.from({ length: totalAnggotaPages }).map((_, i) => (
                          <button
                            key={i}
                            onClick={() => setActiveAnggotaPage(i + 1)}
                            className={`h-8 w-8 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                              i + 1 === activeAnggotaPage
                                ? `${themeClasses.bg} text-white`
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {i + 1}
                          </button>
                        ))}
                        <button
                          disabled={activeAnggotaPage === totalAnggotaPages}
                          onClick={() => setActiveAnggotaPage(prev => Math.min(totalAnggotaPages, prev + 1))}
                          className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                  <Users className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 font-semibold">Tidak ada data anggota terdaftar yang sesuai pencarian.</p>
                </div>
              )}
            </div>
          ) : (
            <div>
              {downloads.length > 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden animate-fade-in">
                  <div className="min-w-full divide-y divide-slate-100 block sm:table">
                    <div className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider px-6 py-4 hidden sm:table-row">
                      <div className="sm:table-cell text-left">Nama Dokumen</div>
                      <div className="sm:table-cell text-center">Tipe File</div>
                      <div className="sm:table-cell text-center">Ukuran</div>
                      <div className="sm:table-cell text-center">Tanggal Unggah</div>
                      <div className="sm:table-cell text-right">Aksi</div>
                    </div>
                    
                    <div className="divide-y divide-slate-100 block sm:table-row-group">
                      {downloads.map((dl) => (
                        <div key={dl.id} className="hover:bg-slate-50/50 block sm:table-row px-6 py-4 sm:p-0">
                          <div className="sm:table-cell px-6 py-4 text-sm font-extrabold text-slate-900 text-left">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0">
                                <FileText className="h-5 w-5" />
                              </div>
                              <span>{dl.title}</span>
                            </div>
                          </div>
                          
                          <div className="sm:table-cell px-6 py-4 text-sm text-slate-500 text-center font-mono">
                            <span className="inline-block sm:hidden text-xs font-bold mr-2 uppercase text-slate-400">Tipe:</span>
                            <span className="px-2.5 py-1 rounded bg-slate-100 text-xs font-bold">{dl.fileType}</span>
                          </div>
                          
                          <div className="sm:table-cell px-6 py-4 text-sm text-slate-500 text-center font-mono">
                            <span className="inline-block sm:hidden text-xs font-bold mr-2 uppercase text-slate-400">Ukuran:</span>
                            {dl.size}
                          </div>
                          
                          <div className="sm:table-cell px-6 py-4 text-sm text-slate-500 text-center font-mono">
                            <span className="inline-block sm:hidden text-xs font-bold mr-2 uppercase text-slate-400">Tanggal:</span>
                            {dl.date}
                          </div>

                           <div className="sm:table-cell px-6 py-4 text-right">
                            <div className="flex flex-wrap items-center justify-end gap-2">
                              {(dl.fileType === 'PDF' || dl.url?.toLowerCase().endsWith('.pdf')) && (
                                <button
                                  onClick={() => setSelectedPdfDownload(dl)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow transition-all cursor-pointer"
                                >
                                  <Eye className="h-3.5 w-3.5" /> Pratinjau PDF
                                </button>
                              )}
                              <a 
                                href={dl.url} 
                                download
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow transition-all"
                              >
                                <DlIcon className="h-3.5 w-3.5" /> Unduh Berkas
                              </a>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                  <DlIcon className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 font-semibold">Belum ada berkas dokumen yang diunggah.</p>
                </div>
              )}
            </div>
          )}

        </div>
      </section>

      {/* 9. Kontak Section (Form & Contact Details, dynamic embed iframe maps safely) */}
      <section id="kontak" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-sm font-bold text-blue-600 uppercase tracking-widest">HUBUNGI KAMI</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2 tracking-tight">
              Sekretariat & Hubungan Masyarakat
            </h2>
            <div className="mt-4 h-1 w-16 bg-amber-400 mx-auto rounded" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            
            {/* Contact Details (Left side - 5 cols) */}
            <div className="lg:col-span-5 bg-slate-900 text-white rounded-3xl p-8 sm:p-10 flex flex-col justify-between shadow-xl">
              <div className="space-y-8">
                <div>
                  <h3 className="text-2xl font-bold text-white">Hubungi Kami</h3>
                  <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                    Kami siap melayani kebutuhan informasi administrasi, keanggotaan, dan sinergi kemitraan guru Pasirwangi.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-white/10 rounded-2xl text-amber-400">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-xs uppercase font-extrabold text-slate-400 tracking-wider">Sekretariat</span>
                      <span className="block text-sm text-slate-200 mt-1">{settings?.address}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-white/10 rounded-2xl text-amber-400">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-xs uppercase font-extrabold text-slate-400 tracking-wider">Telepon & WhatsApp</span>
                      <a href={`https://wa.me/${settings?.whatsapp}`} target="_blank" rel="noreferrer" className="block text-sm text-amber-400 hover:underline mt-1 font-mono">
                        +{settings?.phone} (WhatsApp Aktif)
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-white/10 rounded-2xl text-amber-400">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-xs uppercase font-extrabold text-slate-400 tracking-wider">E-Mail Resmi</span>
                      <a href={`mailto:${settings?.email}`} className="block text-sm text-slate-200 hover:underline mt-1 font-mono">
                        {settings?.email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Maps placeholder/simple embed (Safe inside container limits) */}
              <div className="mt-8 rounded-2xl overflow-hidden h-44 bg-slate-800 border border-slate-700 relative">
                <iframe 
                  title="Google Maps PGRI Pasirwangi"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15825.864195155606!2d107.7884879!3d-7.2458467!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e68ba9b9f3fe2b5%3A0xe67ca35dc5127056!2sPasirwangi%2C%20Garut%20Regency%2C%20West%20Java!5e0!3m2!1sen!2sid!4v1720000000000!5m2!1sen!2sid"
                  className="absolute inset-0 w-full h-full border-0 grayscale opacity-80"
                  allowFullScreen={false} 
                  loading="lazy"
                />
              </div>
            </div>

            {/* Contact Form (Right side - 7 cols) */}
            <div className="lg:col-span-7 bg-slate-50 rounded-3xl p-8 sm:p-10 border border-slate-100 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900 border-l-4 border-amber-400 pl-3 mb-6">
                Kirim Pesan
              </h3>
              
              <form onSubmit={handleContactSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Nama Lengkap</label>
                    <input 
                      type="text" 
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="mt-2 bg-white text-slate-900 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 w-full outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Alamat Email (Opsional)</label>
                    <input 
                      type="email" 
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="mt-2 bg-white text-slate-900 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 w-full outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Subjek Pesan</label>
                  <input 
                    type="text" 
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                    className="mt-2 bg-white text-slate-900 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 w-full outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Isi Lengkap Pesan</label>
                  <textarea 
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    className="mt-2 bg-white text-slate-900 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 w-full outline-none resize-none"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={isSubmittingContact}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold shadow transition-all ${themeClasses.bg} text-white ${themeClasses.hoverBg}`}
                >
                  {isSubmittingContact ? 'Mengirim...' : <><Send className="h-4 w-4" /> Kirim Hubungi Kami</>}
                </button>
              </form>
            </div>

          </div>

        </div>
      </section>

      {/* 10. Footer (Strictly editable & custom text format) */}
      <footer className="bg-slate-950 text-slate-400 py-16 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
            
            {/* Logo and brief summary (5 cols) */}
            <div className="md:col-span-5 space-y-6">
              <div className="flex items-center gap-3">
                <img 
                  src={settings?.logo || '/uploads/logo-pgri.png'} 
                  alt="Logo PGRI" 
                  className="h-14 w-auto object-contain brightness-110"
                  onError={(e) => {
                    e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/d/dd/Logo_PGRI.png";
                  }}
                />
                <div>
                  <span className="block text-lg font-extrabold text-white leading-tight">
                    {settings?.siteName || 'PGRI Pasirwangi'}
                  </span>
                  <span className="block text-xs font-bold text-slate-500 uppercase tracking-widest">
                    KECAMATAN PASIRWANGI
                  </span>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-400 text-justify">
                {settings?.seoDescription}
              </p>
              {/* Social Media Link Icons */}
              <div className="flex gap-4">
                {settings?.facebook && (
                  <a href={settings.facebook} target="_blank" rel="noreferrer" className="p-2.5 rounded-full bg-white/5 hover:bg-blue-600 hover:text-white transition-all text-slate-300">
                    <Facebook className="h-4 w-4" />
                  </a>
                )}
                {settings?.instagram && (
                  <a href={settings.instagram} target="_blank" rel="noreferrer" className="p-2.5 rounded-full bg-white/5 hover:bg-pink-600 hover:text-white transition-all text-slate-300">
                    <Instagram className="h-4 w-4" />
                  </a>
                )}
                {settings?.youtube && (
                  <a href={settings.youtube} target="_blank" rel="noreferrer" className="p-2.5 rounded-full bg-white/5 hover:bg-red-600 hover:text-white transition-all text-slate-300">
                    <Youtube className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Quick Links (3 cols) */}
            <div className="md:col-span-3 space-y-4">
              <h4 className="text-white font-extrabold text-sm uppercase tracking-widest">Tautan Cepat</h4>
              <ul className="space-y-2.5 text-sm font-semibold">
                <li><a href="#beranda" className="hover:text-amber-400 transition-colors">Beranda</a></li>
                <li><a href="#profil" className="hover:text-amber-400 transition-colors">Profil Organisasi</a></li>
                <li><a href="#kepengurusan" className="hover:text-amber-400 transition-colors">Pengurus Cabang</a></li>
                <li><a href="#berita" className="hover:text-amber-400 transition-colors">Berita & Acara</a></li>
                <li><a href="#galeri" className="hover:text-amber-400 transition-colors">Galeri Dokumentasi</a></li>
                <li>
                  <button 
                    onClick={onGoToLogin} 
                    className="hover:text-amber-400 text-left transition-colors cursor-pointer text-yellow-400 font-bold flex items-center gap-1.5"
                  >
                    <span>Admin CMS</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Quick Links Part 2 (4 cols) */}
            <div className="md:col-span-4 space-y-4">
              <h4 className="text-white font-extrabold text-sm uppercase tracking-widest">Kontak Sekretariat</h4>
              <p className="text-sm leading-relaxed">
                {settings?.address}
              </p>
              <div className="space-y-1.5 text-xs font-mono">
                <span className="block">Email: {settings?.email}</span>
                <span className="block">Phone: +{settings?.phone}</span>
              </div>
            </div>

          </div>

          {/* Bottom Copyright footer bar (Strict wording as requested) */}
          <div className="border-t border-slate-900 mt-12 pt-8 text-center text-xs flex flex-col sm:flex-row justify-between items-center gap-4 text-slate-500 font-semibold uppercase tracking-wider">
            <span>@2026 Cabang PGRI Kecamatan Pasirwangi. Developer Asep Akon, S.Pd</span>
            <span>All Rights Reserved</span>
          </div>
        </div>
      </footer>

      {/* ==================== DYNAMIC MODALS ==================== */}

      {/* A. Detail Berita Modal */}
      <AnimatePresence>
        {selectedNews && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedNews(null)}
              className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-3xl w-full max-w-3xl max-h-[85vh] overflow-y-auto shadow-2xl z-10 p-6 sm:p-8 border border-slate-100"
            >
              <button 
                onClick={() => setSelectedNews(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="aspect-[16/9] w-full bg-slate-100 rounded-2xl overflow-hidden relative">
                <img 
                  src={selectedNews.image} 
                  alt={selectedNews.title} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800";
                  }}
                />
              </div>

              <div className="mt-6">
                <div className="flex gap-4 items-center text-xs text-slate-400 font-mono">
                  <span>{selectedNews.dateStr}</span>
                  <span>•</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-white ${themeClasses.bg} font-bold font-sans`}>
                    {categories.find(c => c.id === selectedNews.categoryId)?.name || 'Pendidikan'}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-4 leading-snug">
                  {selectedNews.title}
                </h3>

                <p className="mt-6 text-slate-700 text-sm leading-relaxed whitespace-pre-line text-justify">
                  {selectedNews.content}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* B. Zoom Photo Modal */}
      <AnimatePresence>
        {zoomedImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setZoomedImage(null)}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative max-w-4xl max-h-[90vh] z-10 flex flex-col items-center"
            >
              <button 
                onClick={() => setZoomedImage(null)}
                className="absolute top-4 right-4 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white z-20"
              >
                <X className="h-6 w-6" />
              </button>

              <img 
                src={zoomedImage.src} 
                alt={zoomedImage.title} 
                className="max-w-full max-h-[75vh] object-contain rounded-2xl border border-slate-800"
                onError={(e) => {
                  e.currentTarget.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800";
                }}
              />

              <div className="mt-4 text-center text-white">
                <h4 className="text-lg font-extrabold">{zoomedImage.title}</h4>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* C. Safe Youtube Video play Modal */}
      <AnimatePresence>
        {activeVideoUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveVideoUrl(null)}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-4xl aspect-video bg-black rounded-3xl overflow-hidden z-10"
            >
              <button 
                onClick={() => setActiveVideoUrl(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white z-20"
              >
                <X className="h-5 w-5" />
              </button>

              <iframe 
                title={activeVideoUrl.title}
                src={activeVideoUrl.src}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                allowFullScreen
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* D. Detail Pengurus Modal */}
      <AnimatePresence>
        {selectedPengurus && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPengurus(null)}
              className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-3xl w-full max-w-md shadow-2xl z-10 p-8 border border-slate-200 text-center"
            >
              <button 
                onClick={() => setSelectedPengurus(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                title="Tutup"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Circular mid size profile photo in Modal */}
              <div className="w-36 h-36 mx-auto rounded-full overflow-hidden border-4 border-yellow-400 shadow-md bg-slate-50 mb-6 shrink-0 relative">
                <img 
                  src={selectedPengurus.image} 
                  alt={selectedPengurus.name} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1544717305-2782549b5136?w=400";
                  }}
                />
              </div>

              <span className="text-[10px] font-extrabold text-[#1E3A8A] uppercase tracking-widest block mb-2">PROFIL PENGURUS</span>
              
              <h3 className="text-xl font-black text-slate-900 leading-snug uppercase">
                {selectedPengurus.name}
              </h3>

              <div className="mt-3">
                <span className="text-xs font-extrabold text-yellow-700 uppercase tracking-wider bg-yellow-50 border border-yellow-200/50 px-4 py-1.5 rounded-full inline-block">
                  {selectedPengurus.role}
                </span>
              </div>

              <div className="mt-8 border-t border-slate-100 pt-6 space-y-4 text-left">
                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-slate-400 font-bold uppercase tracking-wider">Organisasi</span>
                  <span className="font-extrabold text-slate-800">Cabang PGRI Pasirwangi</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-slate-400 font-bold uppercase tracking-wider">Masa Bakti</span>
                  <span className="font-extrabold text-[#1E3A8A] font-mono">{selectedPengurus.period}</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-slate-400 font-bold uppercase tracking-wider">Status Jabatan</span>
                  <span className="font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-[10px] uppercase">Aktif</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedPengurus(null)}
                className="w-full py-3 mt-8 bg-[#1E3A8A] hover:bg-blue-800 text-white font-bold text-xs rounded-xl uppercase tracking-wider shadow-lg transition-all duration-200 cursor-pointer"
              >
                Tutup Profil
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* E. Pratinjau KTA Modal */}
      <AnimatePresence>
        {selectedKtaAnggota && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedKtaAnggota(null)}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-md no-print"
            />
            
            {/* Print Styling Injection */}
            <style dangerouslySetInnerHTML={{__html: `
              @media print {
                body * {
                  visibility: hidden !important;
                }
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
                  z-index: 9999 !important;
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

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-3xl w-full max-w-2xl shadow-2xl z-10 p-6 sm:p-8 border border-slate-200 text-center flex flex-col items-center no-print"
            >
              <button 
                onClick={() => setSelectedKtaAnggota(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                title="Tutup"
              >
                <X className="h-5 w-5" />
              </button>

              <span className="text-[10px] font-extrabold text-[#1E3A8A] uppercase tracking-widest block mb-1">KARTU TANDA ANGGOTA</span>
              <h3 className="text-lg font-black text-slate-900 mb-6 uppercase">
                {selectedKtaAnggota.nama}
              </h3>

              {/* KTA card wrapper */}
              <div id="kta-print-container" className="relative max-w-full overflow-hidden rounded-2xl border border-slate-300 shadow-lg bg-slate-100 flex items-center justify-center p-1">
                <img 
                  src={selectedKtaAnggota.fotoKta} 
                  alt={`KTA ${selectedKtaAnggota.nama}`} 
                  className="w-full h-auto max-h-[340px] object-contain rounded-xl print-kta-img"
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600";
                  }}
                />
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 w-full">
                <button
                  onClick={() => handleDownloadKta(selectedKtaAnggota.fotoKta || '', selectedKtaAnggota.nama)}
                  className="py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <DlIcon className="w-4 h-4" /> Unduh KTA
                </button>
                <button
                  onClick={() => window.print()}
                  className="py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Cetak Kartu
                </button>
              </div>

              <button
                onClick={() => setSelectedKtaAnggota(null)}
                className="w-full py-2.5 mt-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl uppercase tracking-wider transition-all cursor-pointer"
              >
                Tutup Pratinjau
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* F. Pratinjau Dokumen PDF Modal */}
      <AnimatePresence>
        {selectedPdfDownload && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPdfDownload(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md no-print"
            />

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-3xl w-full max-w-5xl shadow-2xl z-10 flex flex-col h-[90vh] border border-slate-200 overflow-hidden no-print"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] font-extrabold text-[#1E3A8A] uppercase tracking-widest block">PRATINJAU DOKUMEN PDF</span>
                    <h3 className="text-sm font-black text-slate-900 truncate max-w-[280px] sm:max-w-[480px]">
                      {selectedPdfDownload.title}
                    </h3>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedPdfDownload(null)}
                  className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                  title="Tutup"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* PDF Viewer Body */}
              <div className="flex-1 bg-slate-100 p-4 relative flex flex-col justify-center items-center">
                <iframe 
                  src={`${selectedPdfDownload.url}#toolbar=1&navpanes=0&scrollbar=1`} 
                  title={`PDF Preview - ${selectedPdfDownload.title}`}
                  className="w-full h-full rounded-2xl border border-slate-200/60 shadow-inner bg-white"
                />
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
                  <span className="font-bold text-slate-700 font-mono bg-slate-200/50 px-2 py-0.5 rounded text-[10px]">{selectedPdfDownload.fileType}</span>
                  <span>Ukuran File: <strong className="font-bold text-slate-700">{selectedPdfDownload.size}</strong></span>
                </div>
                
                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  <a
                    href={selectedPdfDownload.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-initial py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-200"
                  >
                    <ExternalLink className="w-4 h-4" /> Buka Tab Baru
                  </a>
                  <a
                    href={selectedPdfDownload.url}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-initial py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <DlIcon className="w-4 h-4" /> Unduh Berkas
                  </a>
                  <button
                    onClick={() => setSelectedPdfDownload(null)}
                    className="w-full sm:w-auto py-2.5 px-5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
