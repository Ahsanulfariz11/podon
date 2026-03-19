import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, ArrowUpRight, MessageCircle, Instagram, Play, ArrowDownRight } from 'lucide-react';
import { supabase, isSupabaseEnabled } from '../lib/supabaseClient';

// ==========================================
// KONFIGURASI UMUM & DATA
// ==========================================
const BRAND_NAME = 'PODONPICTURE';
// TODO: Ganti dengan nomor WhatsApp asli kamu (contoh: 6281234567890)
const WA_LINK = 'https://wa.me/6282152969826';
const IG_LINK = 'https://www.instagram.com/podon.pictures/';

// Menggunakan data lokal (mock) untuk menggantikan Supabase
// agar dapat berjalan lancar di lingkungan pratinjau (preview).
const portfolioDataMock = {
  foto: [
    {
      id: 1,
      title: 'Wedding Session',
      category: 'Wedding',
      description: 'Momen sakral pernikahan dengan sentuhan emosional yang mendalam. Kami fokus menangkap interaksi natural dan kebahagiaan sejati.',
      image_url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=800',
    },
    {
      id: 2,
      title: 'Portrait Studio',
      category: 'Portrait',
      description: 'Sesi potret studio dengan pencahayaan profesional untuk kebutuhan personal branding atau profil perusahaan.',
      image_url: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&q=80&w=800',
    },
    {
      id: 3,
      title: 'Nature Landscape',
      category: 'Nature',
      description: 'Keindahan alam yang ditangkap dengan detail tajam dan komposisi dinamis, cocok untuk dekorasi atau editorial.',
      image_url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=800',
    },
    {
      id: 4,
      title: 'Product Shoot',
      category: 'Commercial',
      description: 'Fotografi produk berkualitas tinggi yang menonjolkan fitur dan nilai jual produk Anda untuk meningkatkan konversi penjualan.',
      image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800',
    },
    {
      id: 5,
      title: 'Engagement Day',
      category: 'Wedding',
      description: 'Cerita awal dari perjalanan cinta Anda, diabadikan dalam suasana yang lebih santai namun tetap penuh makna.',
      image_url: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&q=80&w=800',
    },
    {
      id: 6,
      title: 'Event Coverage',
      category: 'Event',
      description: 'Dokumentasi acara menyeluruh, memastikan setiap momen penting dan tamu undangan terekam dengan baik.',
      image_url: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=800',
    },
  ],
  video: [
    {
      id: 7,
      title: 'Cinematic Wedding',
      category: 'Highlight',
      description: 'Video highlight pernikahan dengan editing sinematik dan pemilihan musik yang menyentuh hati.',
      image_url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=800',
      video_url: 'https://videos.pexels.com/video-files/5532766/5532766-sd_640_360_25fps.mp4',
    },
    {
      id: 8,
      title: 'Company Profile',
      category: 'Corporate',
      description: 'Video profil perusahaan yang profesional untuk membangun kredibilitas dan kepercayaan klien.',
      image_url: 'https://images.unsplash.com/photo-1492724441997-5dc865305da7?auto=format&fit=crop&q=80&w=800',
      video_url: 'https://videos.pexels.com/video-files/855564/855564-sd_640_360_25fps.mp4',
    },
    {
      id: 9,
      title: 'Music Video',
      category: 'Art',
      description: 'Visualisasi musik yang kreatif dengan konsep artistik yang sesuai dengan nuansa lagu.',
      image_url: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&q=80&w=800',
      video_url: 'https://videos.pexels.com/video-files/3195641/3195641-sd_640_360_25fps.mp4',
    },
  ],
};

// ==========================================
// KOMPONEN ANIMASI KUSTOM (Menggantikan AOS)
// ==========================================
const RevealWrapper = ({ children, delay = 0, className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
        } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

// ==========================================
// HALAMAN LANDING
// ==========================================
export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [activeTab, setActiveTab] = useState('foto');
  const [portfolioData, setPortfolioData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);

  const scrollToSection = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    const sectionIds = ['home', 'portfolio', 'services', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) {
          setActiveSection(visible.target.id);
        }
      },
      {
        root: null,
        rootMargin: '0px 0px -70% 0px',
        threshold: 0.2,
      }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchPortfolio = async () => {
      setLoading(true);
      try {
        if (isSupabaseEnabled) {
          const { data, error } = await supabase
            .from('portfolio_items')
            .select('*')
            .eq('type', activeTab)
            .order('id', { ascending: true });

          if (error) throw error;
          setPortfolioData(data ?? []);
        } else {
          // Fallback: gunakan mock data
          await new Promise((resolve) => setTimeout(resolve, 600));
          setPortfolioData(portfolioDataMock[activeTab] || []);
        }
      } catch (err) {
        console.error('Gagal memuat data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPortfolio();
  }, [activeTab]);

  return (
    <div className="bg-white text-stone-900 selection:bg-stone-200 antialiased overflow-x-hidden font-sans min-h-screen">
      <nav
        role="navigation"
        aria-label="Primary navigation"
        className={`fixed w-full z-50 transition-all duration-300 ${scrolled || menuOpen ? 'bg-white/95 backdrop-blur-md shadow-sm py-4' : 'bg-transparent py-6'
          }`}
      >
        <div className="container mx-auto 2xl:max-w-7xl px-4 md:px-6 flex justify-center lg:justify-between items-center relative">
          <div
            className="text-xl md:text-2xl font-extrabold tracking-tighter text-stone-900 z-50 uppercase text-center lg:text-left font-heading"
          >
            PODON<span className="text-stone-400 font-light">PICTURE</span>
          </div>

          <div className="hidden lg:flex items-center space-x-10 text-xs font-semibold tracking-widest uppercase">
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className={`transition-colors ${activeSection === 'home' ? 'text-stone-900' : 'text-stone-400 hover:text-stone-600'
                }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('portfolio')}
              className={`transition-colors ${activeSection === 'portfolio' ? 'text-stone-900' : 'text-stone-400 hover:text-stone-600'
                }`}
            >
              Portfolio
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className={`transition-colors ${activeSection === 'services' ? 'text-stone-900' : 'text-stone-400 hover:text-stone-600'
                }`}
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className={`transition-colors ${activeSection === 'contact' ? 'text-stone-900' : 'text-stone-400 hover:text-stone-600'
                }`}
            >
              Contact
            </button>
            <a
              href={WA_LINK}
              target="_blank"
              rel="noreferrer"
              className="px-6 py-2.5 bg-black text-white rounded-full hover:bg-stone-800 transition-all text-xs font-bold hover:scale-105 transform duration-300"
            >
              Get in Touch
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuOpen}
            className="lg:hidden absolute right-4 top-1/2 -translate-y-1/2 z-50 p-2 text-stone-900 focus:outline-none transition-transform duration-300"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Mobile Menu Dropdown */}
          <div
            aria-hidden={!menuOpen}
            className={`absolute top-full left-0 w-full bg-white border-t border-stone-100 shadow-xl py-6 flex flex-col items-center space-y-6 lg:hidden transition-all duration-300 origin-top ${menuOpen ? 'opacity-100 scale-y-100 pointer-events-auto' : 'opacity-0 scale-y-0 pointer-events-none'
              }`}
          >
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="text-lg font-bold hover:text-stone-500 transition-colors font-heading"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('portfolio')}
              className="text-lg font-bold hover:text-stone-500 transition-colors font-heading"
            >
              Portfolio
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className="text-lg font-bold hover:text-stone-500 transition-colors font-heading"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="text-lg font-bold hover:text-stone-500 transition-colors font-heading"
            >
              Contact
            </button>
            <a
              href={WA_LINK}
              target="_blank"
              rel="noreferrer"
              className="px-8 py-3 bg-black text-white rounded-full font-bold w-3/4 text-center"
            >
              Chat WhatsApp
            </a>
          </div>
        </div>
      </nav>

      <header id="home" className="relative min-h-[100dvh] flex items-center pt-24 lg:pt-0">
        <div className="container mx-auto 2xl:max-w-7xl px-4 md:px-6 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-24 2xl:gap-32">
            <div className="w-full lg:w-1/2 text-center lg:text-left order-2 lg:order-1 pb-10 lg:pb-0">
              <RevealWrapper>
                <div className="inline-block px-3 py-1 mb-4 lg:mb-6 border border-stone-200 rounded-full">
                  <span className="text-stone-500 uppercase tracking-widest text-[10px] font-bold">
                    Photography & Videography
                  </span>
                </div>
                <h1
                  className="text-4xl sm:text-5xl lg:text-7xl 2xl:text-8xl font-bold mb-4 lg:mb-6 leading-[1.1] lg:leading-[0.9] text-stone-900 tracking-tight"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  Capture <br /> <span className="text-stone-300">The Real</span> <br /> Moments.
                </h1>
                <p className="text-stone-500 text-sm md:text-base 2xl:text-lg mb-8 lg:mb-10 max-w-md mx-auto lg:mx-0 leading-relaxed font-medium">
                  Pendekatan visual yang jujur, estetik, dan tak lekang oleh waktu. Kami merekam cerita Anda apa adanya, namun dengan cara terindah.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 md:gap-4 w-full sm:w-auto justify-center lg:justify-start">
                  <a
                    href="#portfolio"
                    className="group px-6 md:px-8 py-3 md:py-4 bg-stone-900 text-white font-bold rounded-full hover:bg-black transition-all flex items-center justify-center gap-3 hover:shadow-lg text-sm md:text-base"
                  >
                    Lihat Portfolio <ArrowDownRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </a>
                  <a
                    href={WA_LINK}
                    target="_blank"
                    rel="noreferrer"
                    className="px-6 md:px-8 py-3 md:py-4 border border-stone-200 text-stone-900 font-bold rounded-full hover:bg-stone-50 transition-all text-sm md:text-base"
                  >
                    Konsultasi
                  </a>
                </div>
              </RevealWrapper>
            </div>

            <div className="w-full lg:w-1/2 order-1 lg:order-2">
              <RevealWrapper delay={200}>
                <div className="relative aspect-[4/5] md:aspect-square lg:aspect-[4/5] 2xl:aspect-[4/3] overflow-hidden rounded-2xl bg-stone-100 shadow-2xl shadow-stone-200 mx-auto max-w-lg lg:max-w-none">
                  <img
                    src="https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=1600"
                    alt="Fotografer profesional sedang bekerja di sesi foto"
                    loading="lazy"
                    className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000 ease-out transform hover:scale-105"
                  />
                  <div className="absolute bottom-4 right-4 lg:bottom-6 lg:right-6 bg-white/90 backdrop-blur-sm p-3 md:p-5 rounded-xl shadow-sm hidden sm:block border border-white/50 animate-float-once">
                    <p className="font-bold text-xl md:text-2xl font-heading">
                      500+
                    </p>
                    <p className="text-[10px] md:text-xs text-stone-500 uppercase tracking-wider">Happy Clients</p>
                  </div>
                </div>
              </RevealWrapper>
            </div>
          </div>
        </div>
      </header>

      <section className="py-16 lg:py-24 bg-stone-50">
        <div className="container mx-auto 2xl:max-w-7xl px-4 md:px-6">
          <RevealWrapper>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl lg:text-5xl font-bold mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Mengapa Pilih PodonPicture?
              </h2>
              <p className="text-stone-500 text-sm md:text-base">
                Kami menggabungkan storytelling, teknik sinematik, dan pendekatan personal untuk membuat setiap momen Anda terasa tak terlupakan.
              </p>
            </div>
          </RevealWrapper>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                key: 'personal',
                title: 'Pendekatan Personal',
                desc: 'Sesi yang disesuaikan dengan karakter dan tujuan Anda, bukan sekadar checklist foto.',
                icon: <MessageCircle className="w-6 h-6" />,
              },
              {
                key: 'fast',
                title: 'Hasil Cepat & Berkualitas',
                desc: 'Proses editing terstruktur dengan hasil yang siap pakai dalam waktu optimal.',
                icon: <ArrowUpRight className="w-6 h-6" />,
              },
              {
                key: 'pro',
                title: 'Tim Profesional',
                desc: 'Tim berpengalaman dengan peralatan premium untuk hasil yang tajam dan estetik.',
                icon: <Play className="w-6 h-6" />,
              },
            ].map((item, index) => (
              <RevealWrapper key={item.key} delay={index * 120}>
                <div className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-md transition-shadow h-full">
                  <div className="w-12 h-12 flex items-center justify-center bg-stone-100 rounded-2xl mb-5">
                    {item.icon}
                  </div>
                  <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-stone-500 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </RevealWrapper>
            ))}
          </div>
        </div>
      </section>

      <div className="py-10 lg:py-16 border-y border-stone-100 bg-stone-50 overflow-hidden">
        <RevealWrapper
          className="container mx-auto 2xl:max-w-7xl px-4 md:px-6 flex justify-between items-center opacity-40 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-500 cursor-default font-bold uppercase tracking-widest text-sm md:text-xl lg:text-2xl 2xl:text-3xl"
          style={{ fontFamily: 'Manrope, sans-serif' }}
        >
          <span>WEDDING</span>
          <span className="hidden md:inline text-stone-300">•</span>
          <span>PORTRAIT</span>
          <span className="hidden md:inline text-stone-300">•</span>
          <span>COMMERCIAL</span>
          <span className="hidden md:inline text-stone-300">•</span>
          <span>EVENTS</span>
        </RevealWrapper>
      </div>

      <section id="portfolio" className="py-16 lg:py-32 2xl:py-40">
        <div className="container mx-auto 2xl:max-w-7xl px-4 md:px-6">
          <RevealWrapper>
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-10 lg:mb-16 gap-6">
              <div>
                <h2
                  className="text-3xl lg:text-5xl font-bold mb-3 lg:mb-4"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  Selected Works
                </h2>
                <p className="text-stone-500 text-sm max-w-xs">Kurasi karya terbaik yang merepresentasikan visi artistik kami.</p>
              </div>

              {/* Tabs */}
              <div className="flex bg-stone-100 p-1 rounded-full w-full lg:w-auto">
                <button
                  onClick={() => setActiveTab('foto')}
                  className={`flex-1 lg:flex-none justify-center px-4 lg:px-6 py-2 rounded-full text-[10px] lg:text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'foto' ? 'bg-white shadow-sm text-black' : 'text-stone-400 hover:text-stone-600'
                    }`}
                >
                  PHOTOGRAPHY
                </button>
                <button
                  onClick={() => setActiveTab('video')}
                  className={`flex-1 lg:flex-none justify-center px-4 lg:px-6 py-2 rounded-full text-[10px] lg:text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'video' ? 'bg-white shadow-sm text-black' : 'text-stone-400 hover:text-stone-600'
                    }`}
                >
                  VIDEOGRAPHY
                </button>
              </div>
            </div>
          </RevealWrapper>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 lg:gap-8 min-h-[400px]">
            {loading ? (
              <div className="col-span-full flex justify-center items-center h-64">
                <div className="w-8 h-8 border-4 border-stone-200 border-t-stone-800 rounded-full animate-spin"></div>
              </div>
            ) : portfolioData.length > 0 ? (
              portfolioData.map((item, index) => (
                <RevealWrapper key={item.id} delay={index * 100}>
                  <div className="group cursor-pointer" onClick={() => setSelectedItem(item)}>
                    <div className="relative overflow-hidden rounded-xl bg-stone-100 aspect-[3/4] mb-4 shadow-sm">
                      {activeTab === 'video' ? (
                        <>
                          <video
                            src={item.video_url}
                            poster={item.image_url}
                            preload="metadata"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            muted
                            loop
                            playsInline
                            onMouseEnter={(e) => e.target.play()}
                            onMouseLeave={(e) => e.target.pause()}
                          />
                          <div className="absolute inset-0 flex items-center justify-center transition-opacity duration-300 group-hover:opacity-0 pointer-events-none">
                            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30">
                              <Play className="w-5 h-5 ml-1 fill-white" />
                            </div>
                          </div>
                        </>
                      ) : (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 filter grayscale-[20%] group-hover:grayscale-0"
                        />
                      )}
                    </div>
                    <div>
                      <h3
                        className="text-lg font-bold group-hover:text-stone-600 transition-colors"
                        style={{ fontFamily: 'Manrope, sans-serif' }}
                      >
                        {item.title}
                      </h3>
                      <p className="text-xs text-stone-400 uppercase tracking-wider mt-1">{item.category}</p>
                    </div>
                  </div>
                </RevealWrapper>
              ))
            ) : (
              <div className="col-span-full text-center text-stone-500 py-10">Belum ada karya di kategori ini.</div>
            )}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container mx-auto 2xl:max-w-7xl px-4 md:px-6">
          <RevealWrapper>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-stone-400 uppercase tracking-widest text-[10px] font-bold">
                Testimoni Klien
              </span>
              <h2 className="text-3xl lg:text-5xl font-bold mt-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Mereka memilih kami karena hasil yang nyata.
              </h2>
            </div>
          </RevealWrapper>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote: 'PodonPicture berhasil menangkap momen pernikahan kami dengan cara yang begitu natural. Hasilnya membuat kami selalu ingin melihatnya ulang.',
                name: 'Alya & Bima',
                role: 'Pengantin',
              },
              {
                quote: 'Timnya profesional, cepat tanggap, dan hasil videonya sangat cinematic. Pelanggan kami pun memuji kualitasnya.',
                name: 'Dewi Harsono',
                role: 'Owner Brand Fashion',
              },
              {
                quote: 'Foto produknya membuat toko online kami terlihat premium. Delivery cepat dan komunikasinya jelas.',
                name: 'Rian Santoso',
                role: 'E-commerce Manager',
              },
            ].map((item, idx) => (
              <RevealWrapper key={idx} delay={idx * 120}>
                <div className="bg-white border border-stone-100 rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow h-full">
                  <p className="text-stone-600 leading-relaxed mb-6">“{item.quote}”</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 font-bold">
                      {item.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{item.name}</p>
                      <p className="text-xs text-stone-400">{item.role}</p>
                    </div>
                  </div>
                </div>
              </RevealWrapper>
            ))}
          </div>
        </div>
      </section>

      <section id="services" className="py-16 lg:py-32 bg-stone-50">
        <div className="container mx-auto 2xl:max-w-7xl px-4 md:px-6">
          <div className="max-w-4xl 2xl:max-w-5xl mx-auto">
            <RevealWrapper>
              <span className="text-stone-400 uppercase tracking-widest text-[10px] font-bold block mb-4">What We Do</span>
              <h2
                className="text-2xl lg:text-4xl 2xl:text-5xl font-bold mb-8 lg:mb-12 leading-tight font-heading"
              >
                Layanan kami dirancang untuk menangkap esensi momen, bukan sekadar dokumentasi.
              </h2>
            </RevealWrapper>

            <div className="grid md:grid-cols-2 gap-x-8 lg:gap-x-20 gap-y-6 lg:gap-y-8">
              {[
                {
                  title: 'Wedding & Engagement',
                  desc: 'Pendekatan editorial untuk hari bahagia Anda. Fokus pada emosi natural dan detail estetis.',
                },
                {
                  title: 'Commercial Visuals',
                  desc: 'Tingkatkan nilai brand dengan foto produk dan campaign yang clean dan persuasif.',
                },
                {
                  title: 'Event Coverage',
                  desc: 'Dokumentasi acara korporat atau privat dengan gaya candid yang tidak mengganggu.',
                },
                {
                  title: 'Creative Session',
                  desc: 'Sesi potret personal atau pre-wedding dengan konsep unik sesuai karakter Anda.',
                },
              ].map((srv, idx) => (
                <RevealWrapper key={idx} delay={idx * 100}>
                  <div className="border-t border-stone-200 pt-5 lg:pt-6 group hover:border-black transition-colors">
                    <h4
                      className="text-lg lg:text-2xl font-bold text-stone-900 mb-2 flex justify-between items-center cursor-pointer font-heading"
                    >
                      {srv.title}{' '}
                      <ArrowUpRight className="w-4 h-4 lg:w-5 lg:h-5 text-stone-300 group-hover:text-black transition-colors transform group-hover:rotate-45 duration-300" />
                    </h4>
                    <p className="text-stone-500 text-sm 2xl:text-base leading-relaxed">{srv.desc}</p>
                  </div>
                </RevealWrapper>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="py-16 lg:py-32 2xl:py-40 bg-white text-center">
        <div className="container mx-auto 2xl:max-w-7xl px-4 md:px-6 max-w-3xl">
          <RevealWrapper>
            <h2
              className="text-4xl lg:text-7xl font-bold mb-6 lg:mb-8 text-stone-900 tracking-tight font-heading"
            >
              Let's create something timeless.
            </h2>
            <p className="text-stone-500 text-sm lg:text-lg mb-8 lg:mb-12">
              Punya ide project atau rencana pernikahan? Diskusikan dengan kami.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-3 lg:gap-4">
              <a
                href={WA_LINK}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 lg:px-10 py-3 lg:py-4 bg-stone-900 text-white font-bold rounded-full hover:bg-black hover:scale-105 transition-all shadow-xl shadow-stone-900/10 text-sm lg:text-base"
              >
                <MessageCircle className="w-4 h-4 lg:w-5 lg:h-5" /> Chat WhatsApp
              </a>
              <a
                href={IG_LINK}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 lg:px-10 py-3 lg:py-4 bg-stone-100 text-stone-900 font-bold rounded-full hover:bg-stone-200 transition-all text-sm lg:text-base"
              >
                <Instagram className="w-4 h-4 lg:w-5 lg:h-5" /> Instagram
              </a>
            </div>
          </RevealWrapper>
        </div>
      </section>

      <footer className="bg-stone-900 text-stone-400 py-8 lg:py-12 border-t border-stone-800">
        <div className="container mx-auto 2xl:max-w-7xl px-4 md:px-6 flex flex-col md:flex-row justify-between items-center gap-4 md:gap-6 text-xs uppercase tracking-widest font-medium">
          <div className="text-white font-bold text-base lg:text-lg tracking-normal normal-case font-heading">
            PODON<span className="text-stone-600 font-light">PICTURE</span>
          </div>
          <p>© {new Date().getFullYear()} All Rights Reserved.</p>
        </div>
      </footer>

      {selectedItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 lg:p-8">
          <div
            className="absolute inset-0 bg-stone-900/80 backdrop-blur-sm"
            onClick={() => setSelectedItem(null)}
          ></div>
          <div className="bg-white w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl relative z-10 flex flex-col lg:flex-row overflow-hidden">
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-4 right-4 z-20 bg-white/50 backdrop-blur-md hover:bg-white text-stone-900 p-2 rounded-full transition-all"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="lg:w-3/5 bg-stone-100 relative min-h-[300px] flex items-center justify-center">
              {activeTab === 'video' && selectedItem.video_url ? (
                <video
                  src={selectedItem.video_url}
                  preload="metadata"
                  className="w-full h-auto max-h-[80vh] object-contain"
                  controls
                  autoPlay
                  muted
                  playsInline
                />
              ) : (
                <img
                  src={selectedItem.image_url}
                  alt={selectedItem.title}
                  loading="lazy"
                  className="w-full h-auto max-h-[80vh] object-contain"
                />
              )}
            </div>
            <div className="lg:w-2/5 p-8 lg:p-12 flex flex-col justify-center bg-white">
              <div className="mb-auto">
                <span className="inline-block px-3 py-1 mb-4 border border-stone-200 rounded-full text-stone-500 uppercase tracking-widest text-[10px] font-bold">
                  {selectedItem.category}
                </span>
                <h3
                  className="text-3xl lg:text-4xl font-bold text-stone-900 mb-6"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  {selectedItem.title}
                </h3>
                <p className="text-stone-500 leading-relaxed text-sm lg:text-base">
                  {selectedItem.description}
                </p>
              </div>
              <div className="mt-8 pt-8 border-t border-stone-100">
                <a
                  href={WA_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full text-center bg-stone-900 text-white font-bold py-4 rounded-xl hover:bg-black transition-all"
                >
                  Book This Service
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {!isSupabaseEnabled && import.meta.env.DEV && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm bg-amber-100 border border-amber-200 text-amber-900 rounded-xl px-4 py-3 shadow-md">
          <strong className="block font-semibold">⚙️ Dev Mode: Supabase belum dikonfigurasi</strong>
          <p className="text-sm">
            Data menggunakan mock lokal. Buat file <code className="bg-white px-1 rounded">.env</code> dan isi <code className="bg-white px-1 rounded">VITE_SUPABASE_URL</code> &amp; <code className="bg-white px-1 rounded">VITE_SUPABASE_ANON_KEY</code>.
          </p>
        </div>
      )}
    </div>
  );
}
