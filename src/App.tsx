import React, { useState, useEffect, useRef } from 'react';
import {
  Terminal, Code2, Database, Shield, Cpu,
  ExternalLink, Mail, MapPin,
  Award, Briefcase, GraduationCap, Globe,
  Layers, ChevronRight, Server, Layout,
  CheckCircle2, AlertCircle, Send, Sun, Moon
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CharlieMascot from './components/CharlieMascot';

gsap.registerPlugin(ScrollTrigger);

interface Project {
  id: string;
  title: { en: string; ar: string };
  category: 'fullstack' | 'backend' | 'frontend';
  description: { en: string; ar: string };
  role: string;
  tech: string[];
  repo: string;
  caseStudySlug: string;
  demoPath: string | null;
  demoType: string;
  highlights: { en: string; ar: string }[];
  status: string;
}

const appBasePath = import.meta.env.BASE_URL.replace(/\/$/, '');

const withBasePath = (path: string) => `${appBasePath}${path}`;

const getCaseStudySlug = () => {
  const pathname = window.location.pathname;
  const routePath = appBasePath && (pathname === appBasePath || pathname.startsWith(`${appBasePath}/`))
    ? pathname.slice(appBasePath.length) || '/'
    : pathname;
  return routePath.match(/^\/projects\/([^/]+)\/?$/)?.[1] ?? null;
};

const GithubIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const LinkedinIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

function ProjectPreviewAnimation({ project, lang }: { project: Project; lang: 'en' | 'ar' }) {
  return (
    <div
      className={`project-preview-animation project-preview-animation--${project.id} is-animated`}
      aria-hidden="true"
    >
      <div className="preview-sidebar">
        <span className="preview-brand-mark" />
        <span className="preview-sidebar-line" />
        <span className="preview-sidebar-line" />
        <span className="preview-sidebar-line" />
        <span className="preview-sidebar-line" />
      </div>
      <div className="preview-dashboard">
        <div className="preview-dashboard-heading">
          <span />
          <i />
        </div>
        <div className="preview-metrics">
          <span />
          <span />
          <span />
        </div>
        {project.id === '3laf-pro' && (
          <div className="preview-shipment-board">
            <span />
            <span />
            <span />
            <div className="preview-ledger-chart"><i /><i /><i /><i /><i /></div>
          </div>
        )}
        {project.id === 'pullman' && (
          <div className="preview-seat-board">
            {Array.from({ length: 18 }, (_, index) => (
              <i key={index} className={index === 7 || index === 10 ? 'is-selected' : ''} />
            ))}
            <span className="preview-route-line" />
            <span className="preview-seat-ticket" />
          </div>
        )}
        {project.id === 'institute' && (
          <div className="preview-record-board">
            <span /><span /><span /><span />
          </div>
        )}
        {project.id === 'library' && (
          <div className="preview-library-board">
            <div className="preview-books"><i /><i /><i className="preview-book-copy" /><i /><i /></div>
            <div className="preview-loan-card">
              <i className="preview-loan-avatar" />
              <span className="preview-loan-card-line" />
              <span className="preview-loan-card-line" />
              <i className="preview-loan-status" />
            </div>
            <span className="preview-checkout-path" />
            <i className="preview-borrowed-book" />
            <div className="preview-loan-ledger">
              <span className="preview-loan-step preview-loan-step--borrow" dir={lang}>
                {lang === 'ar' ? 'إعارة' : 'Borrow'}
              </span>
              <span className="preview-loan-step preview-loan-step--return" dir={lang}>
                {lang === 'ar' ? 'إرجاع' : 'Return'}
              </span>
            </div>
          </div>
        )}
        {project.id === 'map-task' && (
          <div className="preview-map-board">
            <svg viewBox="0 0 240 110" preserveAspectRatio="none">
              <path className="preview-map-polygon" d="M54 76 L86 38 L130 48 L118 82 Z" />
              <path className="preview-map-route" d="M18 82 C54 72 58 26 98 38 S148 91 184 54 S216 35 228 20" />
            </svg>
            <i className="preview-map-pin preview-map-pin--one" />
            <i className="preview-map-pin preview-map-pin--two" />
            <i className="preview-map-pin preview-map-pin--three" />
          </div>
        )}
        {project.id === 'movies-api' && (
          <div className="preview-movie-board">
            <div className="preview-filmstrip">
              <span className="preview-movie-poster preview-movie-poster--back" />
              <span className="preview-movie-poster preview-movie-poster--front" />
            </div>
            <div className="preview-cast-network">
              <span className="preview-cast-entity preview-cast-entity--movie">Movie</span>
              <span className="preview-cast-entity preview-cast-entity--cast">Cast</span>
              <div className="preview-cast-actors">
                <span>Actor</span>
                <span>Actor</span>
                <span>Actor</span>
              </div>
              <svg viewBox="0 0 240 120" preserveAspectRatio="none">
                <path d="M48 60 C70 60 72 60 96 60" />
                <path d="M126 60 C153 60 151 20 190 20" />
                <path d="M126 60 C153 60 151 60 190 60" />
                <path d="M126 60 C153 60 151 100 190 100" />
              </svg>
            </div>
            <div className="preview-api-request">
              <span>GET</span>
              <i />
              <span>movies + cast</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function revealOnScroll(target: HTMLElement) {
  gsap.fromTo(target,
    { autoAlpha: 0, y: 24 },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.65,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: target,
        start: 'top 88%',
        toggleActions: 'play none restart none'
      }
    }
  );
}

export default function App() {
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const stored = localStorage.getItem('theme');
    if (stored) return stored as 'dark' | 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [caseStudySlug, setCaseStudySlug] = useState<string | null>(getCaseStudySlug);

  // Contact Form State
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [formSent, setFormSent] = useState(false);

  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    ScrollTrigger.refresh();
  }, [lang]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from(heroRef.current?.children || [], {
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: 'power3.out'
      });

      gsap.utils.toArray<HTMLElement>('[data-scroll-reveal]:not(.project-showcase-item)')
        .forEach(revealOnScroll);
    });

    return () => ctx.revert();
  }, [caseStudySlug]);

  useEffect(() => {
    const syncCaseStudy = () => {
      setCaseStudySlug(getCaseStudySlug());
    };
    window.addEventListener('popstate', syncCaseStudy);
    return () => window.removeEventListener('popstate', syncCaseStudy);
  }, []);

  useEffect(() => {
    if (!caseStudySlug && window.location.hash === '#projects') {
      requestAnimationFrame(() => document.getElementById('projects')?.scrollIntoView());
    }
  }, [caseStudySlug]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const t = {
    en: {
      brand: "Charly_GD",
      name: "Ahmad Alkhuder",
      role: "Full Stack Developer & Software Engineer",
      location: "Damascus, Syria",
      nav: {
        about: "About",
        projects: "Projects",
        skills: "Tech Stack",
        experience: "Experience",
        achievements: "Achievements",
        contact: "Contact"
      },
      hero: {
        badge: "Available for Opportunities & Engineering Roles",
        title: "Building Scalable Systems & High-Impact Digital Solutions.",
        subtitle: "Full Stack Software Engineer specializing in robust backend architectures, reactive frontends, and clean engineering principles.",
        explore: "Explore Projects",
        contactMe: "Contact Me"
      },
      stats: {
        repos: "GitHub Repositories",
        projects: "Projects",
        experience: "Years of Experience"
      },
      sections: {
        projects: "Projects & Case Studies",
        projectsSub: "Explore all six projects, their technologies, case studies, and available demos.",
        skills: "Technical Expertise",
        skillsSub: "Engineered with modern, production-grade technologies linked to project evidence.",
        experience: "Professional & Academic Experience",
        achievements: "Journey & Achievements",
        contact: "Let's Build Together",
        contactSub: "Send a direct message or connect via professional networks."
      },
      projectCategories: {
        fullstack: "Full Stack",
        backend: "Backend",
        frontend: "Frontend"
      },
      footer: {
        rights: "© 2026 Ahmad Alkhuder (Charly_GD). All rights reserved.",
        note: "Built with React, Tailwind CSS, GSAP, and full Light/Dark Theme System."
      }
    },
    ar: {
      brand: "Charly_GD",
      name: "أحمد الخضر",
      role: "مطور برمجيات متكامل | Full Stack Developer",
      location: "دمشق، سوريا",
      nav: {
        about: "نبذة عني",
        projects: "المشاريع",
        skills: "المهارات التقنية",
        experience: "الخبرات",
        achievements: "الإنجازات",
        contact: "تواصل معي"
      },
      hero: {
        badge: "متاح للفرص والأدوار الهندسية",
        title: "بناء أنظمة قابلة للتوسع وحلول رقمية عالية التأثير.",
        subtitle: "مهندس برمجيات متكامل متخصص في هندسة الخلفيات القوية، الواجهات المتجاوبة، ومبادئ الهندسة النظيفة.",
        explore: "استكشف المشاريع",
        contactMe: "تواصل معي"
      },
      stats: {
        repos: "مستودعات GitHub",
        projects: "مشاريع",
        experience: "سنوات الخبرة"
      },
      sections: {
        projects: "المشاريع ودراسات الحالة",
        projectsSub: "استعرض المشاريع الستة وتقنياتها ودراسات الحالة والعروض التجريبية المتاحة.",
        skills: "الخبرات التقنية",
        skillsSub: "مبنية باستخدام أحدث التقنيات المعيارية الموثقة بالأدلة.",
        experience: "الخبرات المهنية والأكاديمية",
        achievements: "المحطات والإنجازات",
        contact: "لنعمل معاً",
        contactSub: "أرسل رسالة مباشرة أو تواصل عبر شبكات التواصل المهني."
      },
      projectCategories: {
        fullstack: "تطوير متكامل",
        backend: "الخلفية (Backend)",
        frontend: "الواجهات (Frontend)"
      },
      footer: {
        rights: "© 2026 أحمد الخضر (Charly_GD). جميع الحقوق محفوظة.",
        note: "مبني باستخدام React, Tailwind CSS, GSAP ونظام الإضاءة النهاري/الليلي."
      }
    }
  };

  const currentT = t[lang];

  const projects: Project[] = [
    {
      id: "3laf-pro",
      caseStudySlug: "3laf-pro",
      demoPath: "3laf-pro",
      title: { en: "3LAF PRO", ar: "3LAF PRO - منصة الأعلاف" },
      category: "fullstack",
      description: {
        en: "Multi-role agricultural commodities & grain-and-feed trading operations platform featuring admin dashboards, shipments review, credit guarantees, and ledgers.",
        ar: "منصة متكاملة لتجارة العمليات الزراعية والأعلاف متعددة الأدوار تشمل لوحات تحكم للإدارة، مراجعة الشحنات، الضمانات الائتمانية، والدفاتر المالية."
      },
      role: "Technical Lead & Backend Developer (Owner-stated)",
      tech: ["React", "Node.js", "PostgreSQL", "Prisma", "TypeScript", "Tailwind CSS"],
      repo: "https://github.com/ahmad26123/3laf-Pro",
      demoType: "Admin & Portal Simulation",
      highlights: [
        { en: "Role-based portals for Traders, Mills, Farmers, Guarantors, and Investors", ar: "بوابات مخصصة للتجار، المطاحن، المزارعين، الضامنين، والمستثمرين" },
        { en: "Shipment state machine (Pending review, Approved, Rejected, In transit, Delivered)", ar: "دالة حالات الشحنات (قيد المراجعة، موافق عليها، مرفوضة، في الطريق، تم التوصيل)" },
        { en: "Financial ledger with debit/credit tracking and settlement commissions", ar: "دفتر أستاذ مالي مع تتبع المدين/الدائن وعمولات التسوية" }
      ],
      status: "Verified in code & structure"
    },
    {
      id: "pullman",
      caseStudySlug: "pullman",
      demoPath: "pullman-admin",
      title: { en: "Pullman Transport System", ar: "نظام بولمان للنقليات" },
      category: "fullstack",
      description: {
        en: "Transport & bus reservation web platform with Admin overview, Secretary booking desk, dynamic seat maps, and Express/MongoDB backend.",
        ar: "منصة ويب لحجز النقل والحافلات تضم لوحة تحكم للإدارة، مكتب حجز للسكرتارية، خرائط مقاعد تفاعلية، وخلفية Express/MongoDB."
      },
      role: "Full Stack Developer",
      tech: ["Next.js", "Node.js", "Express", "MongoDB", "Mongoose", "JWT", "Tailwind CSS"],
      repo: "https://github.com/ahmad26123/pullman-admin-web",
      demoType: "Admin Web + API Explorer",
      highlights: [
        { en: "Role separation: Admin, Secretary, and Customer workflows", ar: "فصل الأدوار: مسارات المدير، السكرتير، والعميل" },
        { en: "Interactive seat selection with status validation (Reserved, Confirmed, Cancelled)", ar: "اختيار مقاعد تفاعلي مع التحقق من الحالة (محجوز، مؤكد، ملغي)" },
        { en: "JWT authentication and secure trip scheduling", ar: "مصادقة JWT وجدولة آمنة للرحلات" }
      ],
      status: "Verified in code"
    },
    {
      id: "institute",
      caseStudySlug: "institute-management",
      demoPath: "institute-management",
      title: { en: "Baccalaureate Institute Management", ar: "نظام إدارة معهد البكالوريا" },
      category: "fullstack",
      description: {
        en: "Comprehensive educational administration portal supporting 5 distinct roles: Admin, Secretary, Teacher, Student, and Parent.",
        ar: "بوابة إدارة تعليمية شاملة تدعم 5 أدوار متميزة: المدير، السكرتير، المعلم، الطالب، ولي الأمر."
      },
      role: "Full Stack Developer",
      tech: ["React", "Node.js", "Express", "MongoDB", "Tailwind CSS"],
      repo: "https://github.com/ahmad26123/baccalaureate-institute-management-system",
      demoType: "Role-Based Portal",
      highlights: [
        { en: "Multi-dashboard architecture for administrators, teachers, and students", ar: "هندسة لوحات تحكم متعددة للمديرين والمعلمين والطلاب" },
        { en: "Student & teacher record management with filters and search", ar: "إدارة سجلات الطلاب والمعلمين مع الفلاتر والبحث" },
        { en: "Academic evaluations and invoice payment tracking", ar: "التقييمات الأكاديمية وتتبع دفع الفواتير" }
      ],
      status: "Verified in source structure"
    },
    {
      id: "library",
      caseStudySlug: "library-manager",
      demoPath: "library-manager",
      title: { en: "Library Manager", ar: "مدير المكتبة الرقمية" },
      category: "fullstack",
      description: {
        en: "Library administration system for managing book catalogs, authors, copy availability, and borrowing/return workflows.",
        ar: "نظام إدارة مكتبة لإدارة كتالوجات الكتب، المؤلفين، توفر النسخ، وسير عمل الإعارة والإرجاع."
      },
      role: "Full Stack Developer",
      tech: ["React (Vite)", "Node.js", "Express", "JSON DB / MongoDB"],
      repo: "https://github.com/ahmad26123/Library-Manager",
      demoType: "Catalog & Borrow Desk",
      highlights: [
        { en: "Book inventory search, filtering, and copy tracking", ar: "بحث مخزون الكتب، التصفية، وتتبع النسخ" },
        { en: "Author relationship management and detailed views", ar: "إدارة علاقات المؤلفين والعروض التفصيلية" },
        { en: "Borrowing workflow with due dates and return status", ar: "سير عمل الإعارة مع تواريخ الاستحقاق وحالة الإرجاع" }
      ],
      status: "Verified in source"
    },
    {
      id: "map-task",
      caseStudySlug: "map-task",
      demoPath: "map-task",
      title: { en: "Map Task Geospatial Analyzer", ar: "محلل البيانات الجغرافية Map Task" },
      category: "frontend",
      description: {
        en: "Interactive geospatial utility utilizing Leaflet.js to ingest person records, group by gender, plot on map, draw polygons, and compute areas and winners.",
        ar: "أداة جغرافية تفاعلية باستخدام Leaflet.js لإدخال سجلات الأشخاص، التجميع حسب الجنس، الرسم على الخريطة، رسم المضلعات، وحساب المساحات."
      },
      role: "Collaborative Contributor",
      tech: ["JavaScript", "Leaflet.js", "HTML5/CSS3"],
      repo: "https://github.com/rashahalima/map-task",
      demoType: "Interactive Map & Polygon Tool",
      highlights: [
        { en: "Automatic gender grouping and marker clustering on interactive Leaflet map", ar: "تجميع تلقائي حسب الجنس وتجميع العلامات على خريطة تفاعلية" },
        { en: "Polygon area calculation and comparative winner/loser logic", ar: "حساب مساحة المضلع ومنطق مقارنة الفائز والخاسر" },
        { en: "Farthest winner and youngest loser analytics callouts", ar: "إحصائيات أبعد فائز وأصغر خاسر" }
      ],
      status: "Verified in source review (7 commits)"
    },
    {
      id: "movies-api",
      caseStudySlug: "movies-actors-api",
      demoPath: null,
      title: { en: "Movies & Actors REST API", ar: "واجهة برمجة تطبيقات الأفلام والممثلين" },
      category: "backend",
      description: {
        en: "Robust Express & MongoDB backend providing complete RESTful endpoints for movies, actors, and cast relationship mapping with seed data.",
        ar: "خلفية Express & MongoDB قوية توفر نقاط نهاية RESTful كاملة للأفلام والممثلين وعلاقات طاقم العمل."
      },
      role: "Backend Developer",
      tech: ["Node.js", "Express", "MongoDB", "Mongoose", "Postman"],
      repo: "https://github.com/ahmad26123/movies-actors-api",
      demoType: "API Explorer",
      highlights: [
        { en: "Full CRUD for movies, directors, and actors with ratings", ar: "CRUD كامل للأفلام والمخرجين والممثلين مع التقييمات" },
        { en: "Many-to-many movie-actor cast relationship routing", ar: "توجيه علاقات العديد إلى العديد بين الأفلام والممثلين" },
        { en: "Pre-configured database seeding and validation schemas", ar: "بذور قاعدة بيانات مهيأة مسبقاً ومخططات تحقق" }
      ],
      status: "Verified in source"
    }
  ];

  const caseStudyProject = projects.find(project => project.caseStudySlug === caseStudySlug) ?? null;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.project-showcase-item').forEach(revealOnScroll);
    });
    return () => ctx.revert();
  }, [caseStudySlug]);

  const openCaseStudy = (event: React.MouseEvent<HTMLAnchorElement>, project: Project) => {
    event.preventDefault();
    window.history.pushState(null, '', withBasePath(`/projects/${project.caseStudySlug}`));
    setCaseStudySlug(project.caseStudySlug);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const returnToProjects = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    window.history.pushState(null, '', withBasePath('/#projects'));
    setCaseStudySlug(null);
    requestAnimationFrame(() => {
      document.getElementById('projects')?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) return;
    setFormSent(true);
    setContactForm({ name: '', email: '', message: '' });
    setTimeout(() => setFormSent(false), 5000);
  };

  if (caseStudyProject) {
    return (
      <main className="case-study-page" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="case-study-shell">
          <div className="case-study-top">
            <a href={withBasePath('/#projects')} onClick={returnToProjects} className="case-study-back">
              <ChevronRight className="case-study-back-icon" aria-hidden="true" />
              {lang === 'ar' ? 'العودة إلى المشاريع' : 'Back to projects'}
            </a>
            <div className="case-study-controls">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={lang === 'ar' ? 'تبديل المظهر' : 'Toggle theme'}
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
              >
                <Globe size={16} aria-hidden="true" />
                {lang === 'en' ? 'العربية' : 'English'}
              </button>
            </div>
          </div>
          <div className="case-study-heading">
            <p className="case-study-kicker">
              {lang === 'ar' ? 'دراسة حالة المشروع' : 'Project case study'}
            </p>
            <h1>{caseStudyProject.title[lang]}</h1>
            <p className="case-study-description">{caseStudyProject.description[lang]}</p>
          </div>
          <section className="case-study-details" aria-label={lang === 'ar' ? 'تفاصيل المشروع' : 'Project details'}>
            <div>
              <h2>{lang === 'ar' ? 'الدور' : 'Role'}</h2>
              <p>{caseStudyProject.role}</p>
            </div>
            <div>
              <h2>{lang === 'ar' ? 'التقنيات' : 'Technologies'}</h2>
              <ul className="case-study-tags">
                {caseStudyProject.tech.map(technology => <li key={technology}>{technology}</li>)}
              </ul>
            </div>
            <div>
              <h2>{lang === 'ar' ? 'نقاط بارزة' : 'Highlights'}</h2>
              <ul className="case-study-highlights">
                {caseStudyProject.highlights.map(highlight => (
                  <li key={highlight.en}>{highlight[lang]}</li>
                ))}
              </ul>
            </div>
          </section>
          <div className="case-study-actions">
            {caseStudyProject.demoPath && (
              <a
                href={withBasePath(`/projects/${caseStudyProject.demoPath}/index.html`)}
                target="_blank"
                rel="noopener noreferrer"
                className="portfolio-action portfolio-action-primary"
              >
                {lang === 'ar' ? 'فتح العرض التجريبي' : 'Open live demo'}
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            )}
            <a
              href={caseStudyProject.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="portfolio-action portfolio-action-secondary"
            >
              GitHub
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>
          {caseStudyProject.demoPath && (
            <div className="case-study-demo">
              <p>{lang === 'ar' ? 'عرض تفاعلي تجريبي — محاكاة، وليس اتصالاً بخلفية مباشرة.' : 'Interactive demo simulation — not connected to a live backend.'}</p>
              <iframe
                src={withBasePath(`/projects/${caseStudyProject.demoPath}/index.html`)}
                title={`${caseStudyProject.title.en} interactive demo simulation`}
                loading="lazy"
              />
            </div>
          )}
        </div>
      </main>
    );
  }

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="portfolio-app min-h-screen transition-colors duration-300">

      {/* Top Bar / Navigation */}
      <header className="sticky top-0 z-50 glass-panel border-b backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">

          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-bold font-mono text-lg shadow-lg animate-pulse"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--bg-main)',
                boxShadow: '0 10px 24px color-mix(in srgb, var(--primary) 30%, transparent)',
              }}
            >
              AG
            </div>
            <div>
              <span
                className="font-display font-bold text-lg tracking-wider bg-clip-text text-transparent"
                style={{ backgroundImage: 'linear-gradient(to right, var(--accent), var(--text-secondary))' }}
              >
                {currentT.name}
              </span>
              <span className="block text-xs font-mono" style={{ color: 'var(--accent)' }}>
                @{currentT.brand}
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 font-medium text-sm opacity-90">
            <a href="#about" className="hover:text-accent transition-colors">{currentT.nav.about}</a>
            <a href="#projects" className="hover:text-accent transition-colors">{currentT.nav.projects}</a>
            <a href="#skills" className="hover:text-accent transition-colors">{currentT.nav.skills}</a>
            <a href="#experience" className="hover:text-accent transition-colors">{currentT.nav.experience}</a>
            <a href="#achievements" className="hover:text-accent transition-colors">{currentT.nav.achievements}</a>
            <a href="#contact" className="hover:text-accent transition-colors">{currentT.nav.contact}</a>
          </nav>

          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              className="p-2 rounded-lg glass-panel hover:bg-accent/20 border transition-all transform hover:scale-105"
              title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-accent" />
              )}
            </button>

            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="px-3 py-1.5 rounded-lg border glass-panel text-xs font-mono font-semibold hover:bg-accent/20 transition-all flex items-center gap-1.5 transform hover:scale-105"
            >
              <Globe className="w-3.5 h-3.5 text-accent" />
              {lang === 'en' ? 'العربية' : 'English'}
            </button>

            <a
              href="https://github.com/ahmad26123"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg glass-panel hover:bg-accent/30 border transition-colors transform hover:scale-110"
              title="GitHub Profile"
            >
              <GithubIcon className="w-5 h-5" />
            </a>
          </div>

        </div>
      </header>

      {/* Hero Section */}
      <section ref={heroRef} className="portfolio-hero">
        <div className="portfolio-hero-inner">
          <div className="portfolio-hero-layout">
            <div className="portfolio-hero-character" aria-label="Charlie mascot">
              <CharlieMascot />
            </div>
            <div className="portfolio-hero-copy" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
              <p className="portfolio-hero-role">{currentT.role}</p>
              <h1>{currentT.name}</h1>
              <h2>{currentT.hero.title}</h2>
              <p className="portfolio-hero-summary">{currentT.hero.subtitle}</p>
              <p className="portfolio-hero-location">
                <MapPin size={15} aria-hidden="true" />
                {currentT.location}
              </p>
              <div className="portfolio-hero-actions">
                <a href="#projects" className="portfolio-action portfolio-action-primary">
                  {currentT.hero.explore}
                  <ChevronRight size={17} aria-hidden="true" />
                </a>
                <a href="#contact" className="portfolio-action portfolio-action-secondary">
                  {currentT.hero.contactMe}
                </a>
              </div>
              <div className="portfolio-social-links">
                <a href="https://github.com/ahmad26123" target="_blank" rel="noopener noreferrer">
                  <GithubIcon />
                  GitHub
                </a>
                <a href="https://linkedin.com/in/ahmad-alkhuder-573342443" target="_blank" rel="noopener noreferrer">
                  <LinkedinIcon />
                  LinkedIn
                </a>
              </div>
              <dl className="portfolio-hero-stats">
                <div>
                  <dt>{currentT.stats.repos}</dt>
                  <dd>25</dd>
                  <small className="portfolio-hero-stat-note">
                    {lang === 'ar' ? 'حتى 9 ديسمبر 2026' : 'As of 9 Dec 2026'}
                  </small>
                </div>
                <div>
                  <dt>{currentT.stats.projects}</dt>
                  <dd>6</dd>
                </div>
                <div>
                  <dt>{currentT.stats.experience}</dt>
                  <dd>2</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 relative border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            <div data-scroll-reveal>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border text-xs font-mono text-accent mb-6">
                <span>About Me & Philosophy</span>
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl mb-6">
                Engineering with purpose, curiosity, and precision.
              </h2>
              <p className="opacity-90 text-base leading-relaxed mb-6">
                I am <strong className="text-accent">Ahmad Alkhuder</strong> (known as <strong className="text-accent">Charly_GD</strong>), a Full Stack Software Engineer based in Damascus, Syria. I build robust backend architectures, reactive web applications, and intuitive user experiences.
              </p>
              <p className="opacity-80 text-sm leading-relaxed mb-6">
                Beyond coding web services and databases, my passions span UX research, 3D modeling and printing, Unity 2D game development, and exploring digital solutions that empower communities.
              </p>
              <div className="flex flex-wrap gap-3 font-mono text-xs">
                <span className="px-3 py-1.5 rounded-lg bg-accent/20 text-accent border border-accent/30">#CleanArchitecture</span>
                <span className="px-3 py-1.5 rounded-lg bg-accent/20 text-accent border border-accent/30">#FullStack</span>
                <span className="px-3 py-1.5 rounded-lg bg-accent/20 text-accent border border-accent/30">#3DModelling</span>
              </div>
            </div>

            <div className="glass-panel p-8 rounded-2xl border relative" data-scroll-reveal>
              <div className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-accent/30 animate-ping"></div>
              <h3 className="font-display font-bold text-xl mb-4 text-accent">Quick Profile Facts</h3>
              <ul className="space-y-3 text-sm font-mono opacity-90">
                <li className="flex items-center justify-between border-b pb-2">
                  <span className="opacity-70">Location:</span>
                  <span>Damascus, Syria</span>
                </li>
                <li className="flex items-center justify-between border-b pb-2">
                  <span className="opacity-70">Primary Brand:</span>
                  <span className="text-accent">Charly_GD</span>
                </li>
                <li className="flex items-center justify-between border-b pb-2">
                  <span className="opacity-70">Hackathon Award:</span>
                  <span className="text-accent">1st Place (Bytes4Future)</span>
                </li>
                <li className="flex items-center justify-between border-b pb-2">
                  <span className="opacity-70">Interests:</span>
                  <span>Gaming, 3D Printing, Anime</span>
                </li>
              </ul>
            </div>

          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section id="projects" className="portfolio-projects">
        <div className="portfolio-projects-inner">
          <div className="portfolio-projects-heading" data-scroll-reveal>
            <div>
              <p className="portfolio-section-kicker">
                {lang === 'ar' ? 'جميع المشاريع' : 'All projects'}
              </p>
              <h2>{currentT.sections.projects}</h2>
              <p className="portfolio-projects-intro">{currentT.sections.projectsSub}</p>
            </div>
          </div>

          <div className="portfolio-project-list">
            {projects.map(project => {
              const previewUrl = project.demoPath
                ? withBasePath(`/projects/${project.demoPath}/index.html`)
                : null;
              const hasPreviewAnimation = Boolean(previewUrl) || project.id === 'movies-api';
              return (
                <article key={project.id} data-scroll-reveal className="project-showcase-item">
                  <div className="project-showcase-preview">
                    {hasPreviewAnimation ? (
                      <div className="project-preview-window">
                        <div className="project-preview-bar" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                          <small>{project.title.en}</small>
                        </div>
                        <ProjectPreviewAnimation project={project} lang={lang} />
                        <span className="project-preview-caption">
                          {project.id === 'movies-api'
                            ? (lang === 'ar' ? 'تصوّر توضيحي لعلاقات API' : 'Illustrative API relationship concept')
                            : project.id === 'library'
                              ? (lang === 'ar' ? 'تصوّر توضيحي لسير الإعارة' : 'Illustrative borrowing workflow')
                              : (lang === 'ar' ? 'تصوّر توضيحي للواجهة' : 'Illustrative interface concept')}
                        </span>
                      </div>
                    ) : (
                      <div className="project-preview-window">
                        <div className="project-preview-unavailable">
                          <Code2 size={26} aria-hidden="true" />
                          <span>{lang === 'ar' ? 'لا تتوفر معاينة للمشروع' : 'No project preview available'}</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="project-showcase-content">
                    <div className="project-showcase-copy">
                      <p className="project-category">{currentT.projectCategories[project.category]}</p>
                      <h3 className="project-showcase-title">{project.title[lang]}</h3>
                      <p>{project.description[lang]}</p>
                      <ul className="project-tech-list" aria-label={lang === 'ar' ? 'التقنيات' : 'Technologies'}>
                        {project.tech.map(technology => <li key={technology}>{technology}</li>)}
                      </ul>
                    </div>
                    <div className="project-showcase-actions">
                      <a
                        href={withBasePath(`/projects/${project.caseStudySlug}`)}
                        onClick={event => openCaseStudy(event, project)}
                        className="project-case-study-link"
                      >
                        {lang === 'ar' ? 'عرض دراسة الحالة' : 'View Case Study'}
                        <ChevronRight size={16} aria-hidden="true" />
                      </a>
                      {previewUrl && (
                        <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                          {lang === 'ar' ? 'العرض التجريبي' : 'Live Demo'}
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      )}
                      <a href={project.repo} target="_blank" rel="noopener noreferrer">
                        GitHub
                        <ExternalLink size={14} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section id="skills" className="py-20 relative border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center max-w-2xl mx-auto mb-16" data-scroll-reveal>
            <h2 className="font-display font-bold text-3xl sm:text-4xl mb-3">
              {currentT.sections.skills}
            </h2>
            <p className="opacity-80">
              {currentT.sections.skillsSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

            {/* Frontend */}
            <div className="glass-panel p-6 rounded-2xl border hover:border-accent/40 transition-colors" data-scroll-reveal>
              <div className="w-12 h-12 rounded-xl bg-accent/15 text-accent flex items-center justify-center mb-4">
                <Layout className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg mb-3">Frontend</h3>
              <ul className="space-y-2 text-sm opacity-90 font-mono">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> React & Next.js</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> TypeScript / JavaScript</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> Tailwind CSS / Vite</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> Leaflet.js / Charts</li>
              </ul>
            </div>

            {/* Backend */}
            <div className="glass-panel p-6 rounded-2xl border hover:border-accent/40 transition-colors" data-scroll-reveal>
              <div className="w-12 h-12 rounded-xl bg-accent/15 text-accent flex items-center justify-center mb-4">
                <Server className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg mb-3">Backend</h3>
              <ul className="space-y-2 text-sm opacity-90 font-mono">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> Node.js & Express</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> NestJS & ASP.NET MVC</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> REST APIs & JWT Auth</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> RBAC & Middleware</li>
              </ul>
            </div>

            {/* Databases */}
            <div className="glass-panel p-6 rounded-2xl border hover:border-accent/40 transition-colors" data-scroll-reveal>
              <div className="w-12 h-12 rounded-xl bg-accent/15 text-accent flex items-center justify-center mb-4">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg mb-3">Databases & ODM</h3>
              <ul className="space-y-2 text-sm opacity-90 font-mono">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> MongoDB & Mongoose</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> PostgreSQL & Prisma</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> SQL Server</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> Relational Modeling</li>
              </ul>
            </div>

            {/* Engineering & Quality */}
            <div className="glass-panel p-6 rounded-2xl border hover:border-accent/40 transition-colors" data-scroll-reveal>
              <div className="w-12 h-12 rounded-xl bg-accent/15 text-accent flex items-center justify-center mb-4">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg mb-3">Engineering</h3>
              <ul className="space-y-2 text-sm opacity-90 font-mono">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> OOP & SOLID Principles</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> Clean Architecture</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> Git & GitHub Workflow</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> UX Research & Testing</li>
              </ul>
            </div>

          </div>

        </div>
      </section>

      {/* Experience & Achievements */}
      <section id="experience" className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

            {/* Experience */}
            <div>
              <div className="flex items-center gap-3 mb-8" data-scroll-reveal>
                <div className="p-2.5 rounded-xl bg-accent/15 text-accent">
                  <Briefcase className="w-6 h-6" />
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl">
                  {currentT.sections.experience}
                </h2>
              </div>

              <div className="space-y-6">
                <div className="glass-panel p-6 rounded-2xl border hover:border-accent/40 transition-colors" data-scroll-reveal>
                  <span className="px-2.5 py-1 rounded bg-accent/15 text-accent text-xs font-mono font-medium">
                    Jan – Jul 2026
                  </span>
                  <h3 className="font-display font-bold text-xl mt-3 mb-1">Marrota — Travel & Tourism Agency</h3>
                  <p className="text-accent text-sm font-medium mb-3">Web Implementation & UX Specialist (Part-time) / Social Media Creator</p>
                  <p className="opacity-80 text-sm leading-relaxed">
                    Conducted competitor analysis, built user journeys, and managed website implementation and deployment while scaling social media engagement.
                  </p>
                </div>

                <div className="glass-panel p-6 rounded-2xl border hover:border-accent/40 transition-colors" data-scroll-reveal>
                  <span className="px-2.5 py-1 rounded bg-accent/15 text-accent text-xs font-mono font-medium">
                    Mar 2026 – Present
                  </span>
                  <h3 className="font-display font-bold text-xl mt-3 mb-1">Look and Cook — 3D Printing Studio</h3>
                  <p className="text-accent text-sm font-medium mb-3">Co-Founder & 3D Design Specialist</p>
                  <p className="opacity-80 text-sm leading-relaxed">
                    Specializing in 3D modeling, product and mold design, business analysis, and production operations.
                  </p>
                </div>

                <div className="glass-panel p-6 rounded-2xl border hover:border-accent/40 transition-colors" data-scroll-reveal>
                  <span className="px-2.5 py-1 rounded bg-accent/15 text-accent text-xs font-mono font-medium">
                    2024 – 2026
                  </span>
                  <h3 className="font-display font-bold text-xl mt-3 mb-1">Freelance & Academic Projects</h3>
                  <p className="text-accent text-sm font-medium mb-3">Full-Stack Developer</p>
                  <p className="opacity-80 text-sm leading-relaxed">
                    Developed administrative systems using C# / ASP.NET MVC / SQL Server, relational databases, and multi-clinic doctor appointment systems.
                  </p>
                </div>
              </div>
            </div>

            {/* Achievements & Journey */}
            <div id="achievements">
              <div className="flex items-center gap-3 mb-8" data-scroll-reveal>
                <div className="p-2.5 rounded-xl bg-accent/15 text-accent">
                  <Award className="w-6 h-6" />
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl">
                  {currentT.sections.achievements}
                </h2>
              </div>

              <div className="space-y-6">
                <div className="glass-panel p-6 rounded-2xl border border-accent/30 hover:border-accent transition-colors" data-scroll-reveal>
                  <span className="px-2.5 py-1 rounded bg-accent/20 text-accent text-xs font-mono font-bold">
                    26 Nov 2026
                  </span>
                  <h3 className="font-display font-bold text-xl mt-3 mb-1">Bytes4Future Hackathon — 1st Place</h3>
                  <p className="opacity-80 text-sm leading-relaxed">
                    Secured first place with team 3LAF PRO, building an advanced agricultural commodities trading and operations ecosystem.
                  </p>
                </div>

                <div className="glass-panel p-6 rounded-2xl border hover:border-accent/40 transition-colors" data-scroll-reveal>
                  <span className="px-2.5 py-1 rounded bg-accent/15 text-accent text-xs font-mono font-medium">
                    2017
                  </span>
                  <h3 className="font-display font-bold text-xl mt-3 mb-1">World Robot Olympiad — 3rd Place</h3>
                  <p className="opacity-80 text-sm leading-relaxed">
                    Achieved third place demonstrating early engineering and robotics problem-solving capabilities.
                  </p>
                </div>

                <div className="glass-panel p-6 rounded-2xl border hover:border-accent/40 transition-colors" data-scroll-reveal>
                  <span className="px-2.5 py-1 rounded bg-accent/15 text-accent text-xs font-mono font-medium">
                    2023 – 2024
                  </span>
                  <h3 className="font-display font-bold text-xl mt-3 mb-1">Al-Rabita Literary & Social Association</h3>
                  <p className="opacity-80 text-sm leading-relaxed">
                    Technical & Educational Volunteer delivering Scratch and robotics activities for teenagers and youth empowerment programs.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 relative border-t">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center max-w-xl mx-auto mb-12" data-scroll-reveal>
            <h2 className="font-display font-bold text-3xl sm:text-4xl mb-3">
              {currentT.sections.contact}
            </h2>
            <p className="opacity-80 text-base">
              {currentT.sections.contactSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

            <div className="space-y-6">
              <div className="glass-panel p-6 rounded-2xl border flex items-center gap-4" data-scroll-reveal>
                <div className="p-3 rounded-xl bg-accent/15 text-accent">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-mono opacity-60">Email</div>
                  <a href="mailto:ahmadalkhuder26@gmail.com" className="text-sm font-semibold text-accent hover:underline">
                    ahmadalkhuder26@gmail.com
                  </a>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl border flex items-center gap-4" data-scroll-reveal>
                <div className="p-3 rounded-xl bg-accent/15 text-accent">
                  <LinkedinIcon className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-mono opacity-60">LinkedIn</div>
                  <a href="https://linkedin.com/in/ahmad-alkhuder-573342443" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-accent hover:underline">
                    ahmad-alkhuder-573342443
                  </a>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl border flex items-center gap-4" data-scroll-reveal>
                <div className="p-3 rounded-xl bg-accent/15 text-accent">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-mono opacity-60">Location</div>
                  <span className="text-sm font-semibold">
                    {currentT.location}
                  </span>
                </div>
              </div>
            </div>

            <div className="glass-panel p-8 rounded-2xl border relative" data-scroll-reveal>
              {formSent ? (
                <div className="text-center py-12 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-accent/20 text-accent flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-accent">Message Sent Successfully!</h3>
                  <p className="text-xs font-mono opacity-80">Thank you for reaching out. Ahmad will get back to you shortly.</p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono opacity-70 mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full glass-panel border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-accent"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono opacity-70 mb-1">Your Email</label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full glass-panel border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-accent"
                      placeholder="john@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono opacity-70 mb-1">Message</label>
                    <textarea
                      required
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className="w-full glass-panel border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-accent"
                      placeholder="Hello Ahmad, I'd like to discuss an opportunity..."
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-brand to-accent text-white font-semibold text-xs font-mono shadow-lg hover:opacity-95 transition-all flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Send Message
                  </button>
                </form>
              )}
            </div>

          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t text-center text-xs font-mono opacity-60">
        <div className="max-w-7xl mx-auto px-4">
          <p className="mb-2">{currentT.footer.rights}</p>
          <p>{currentT.footer.note}</p>
        </div>
      </footer>

    </div>
  );
}
