import fs from 'node:fs';
import path from 'node:path';
import type {
  BlogPost,
  Certificate,
  Course,
  Enquiry,
  ExamMark,
  NotificationItem,
  Project,
  SiteSettings,
  StudyMaterial,
  VivaMark,
} from '../src/types.ts';

export interface StoredAdminAccount {
  email: string;
  fullName: string;
  passwordHash: string;
  claimedAt: string;
}

export interface StoredStudent {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  studentId: string;
  course: string;
  campus: 'Calicut' | 'Perinthalmanna';
  status: 'Active' | 'Pending' | 'Completed';
  passwordHash: string;
  readNotificationIds: string[];
  createdAt: string;
}

export interface StoredStudyMaterial extends StudyMaterial {
  storedFileName: string;
}

export interface AppDatabase {
  adminAccount: StoredAdminAccount | null;
  courses: Course[];
  projects: Project[];
  blogs: BlogPost[];
  materials: StoredStudyMaterial[];
  students: StoredStudent[];
  examMarks: ExamMark[];
  vivaMarks: VivaMark[];
  certificates: Certificate[];
  notifications: NotificationItem[];
  enquiries: Enquiry[];
  settings: SiteSettings;
}

/**
 * Generates a valid, minimal single-page PDF buffer containing clean plain text
 * so every study material and textbook has a real downloadable PDF on disk.
 */
export function buildSimplePdfBuffer(title: string, lines: string[]): Buffer {
  const escapePdf = (text: string) =>
    text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

  const textOps: string[] = [
    'BT',
    '/F1 18 Tf',
    '54 750 Td',
    `(${escapePdf(title)}) Tj`,
    '/F1 11 Tf',
    '0 -28 Td',
  ];

  for (const line of lines.slice(0, 32)) {
    textOps.push(`(${escapePdf(line.slice(0, 92))}) Tj`);
    textOps.push('0 -18 Td');
  }
  textOps.push('ET');

  const streamContent = textOps.join('\n');
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(streamContent, 'utf8')} >> stream\n${streamContent}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];

  let body = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(body, 'utf8'));
    body += `${obj}\n`;
  }
  const xrefStart = Buffer.byteLength(body, 'utf8');
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    body += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  body += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(body, 'utf8');
}

export function ensureStarterMaterialFiles(uploadsDir: string, materials: StoredStudyMaterial[]) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  for (const item of materials) {
    const target = path.resolve(uploadsDir, path.basename(item.storedFileName));
    if (!fs.existsSync(target)) {
      const pdf = buildSimplePdfBuffer(`SISCO MEDIA SCHOOL - ${item.title}`, [
        `Category: ${item.category}`,
        `Course: ${item.courseTitle}`,
        '----------------------------------------------------------------------',
        item.description,
        '',
        'Study Guide Summary:',
        '1. Review core workflows and project specifications covered in studio labs.',
        '2. Complete practical exercises using campus workstations or approved tools.',
        '3. Prepare portfolio deliverables for scheduled viva and module evaluation.',
        '',
        'Authorized Student Copy - SISCO MEDIA SCHOOL (SISCO Institute)',
        'Campuses: Calicut & Perinthalmanna',
      ]);
      fs.writeFileSync(target, pdf);
    }
  }
}

export function createInitialDatabase(): AppDatabase {
  const courses: Course[] = [
    {
      id: 'course-diploma-ai-mm',
      slug: 'full-stack-ai-digital-marketing-multimedia-diploma',
      title: 'Full Stack AI Digital Marketing & Multimedia Diploma',
      description:
        'Our flagship 8-month studio program uniting graphic design, UI/UX, video production, motion graphics, performance marketing, and applied AI workflows.',
      duration: '8 Months',
      skills: [
        'AI Content & Prompt Systems',
        'Performance Marketing & SEO',
        'Brand Identity & UI/UX',
        'Premiere Pro & After Effects',
        'AI Filmmaking Workflows',
        'Client Freelancing',
      ],
      featured: true,
      campuses: ['Calicut', 'Perinthalmanna'],
      syllabus: [
        'Visual Communication, Typography & Generative Design',
        'UI/UX Architecture & Interactive Prototyping',
        'Digital Cinematography, Editing & Motion Compositing',
        'Full-Funnel Digital Marketing, SEO & Analytics',
        'AI Filmmaking, Automation & Portfolio Capstone',
      ],
      outcomes: [
        'Complete multi-disciplinary studio portfolio',
        'Hands-on campaign & production experience',
        'Client pitching & freelance workflow readiness',
      ],
    },
    {
      id: 'course-graphic',
      slug: 'graphic-designing',
      title: 'Graphic Designing',
      description:
        'Master visual hierarchy, brand identity systems, editorial layout, packaging, and AI-assisted concept exploration for print and digital media.',
      duration: '3 Months',
      skills: ['Adobe Photoshop', 'Illustrator', 'InDesign', 'Brand Systems', 'AI Concepting'],
      featured: false,
      campuses: ['Calicut', 'Perinthalmanna'],
      syllabus: [
        'Color Theory, Grids & Typography',
        'Vector Illustration & Logo Craft',
        'Print Production & Packaging Mockups',
        'AI Ideation & Brand Guidelines',
      ],
      outcomes: ['Brand identity book', 'Campaign poster series', 'Print-ready packaging assets'],
    },
    {
      id: 'course-uiux',
      slug: 'ui-ux-designing',
      title: 'UI/UX Designing',
      description:
        'Design intuitive digital products from user research and wireframing to interactive design systems and developer-ready prototypes.',
      duration: '4 Months',
      skills: ['Figma', 'Design Systems', 'User Research', 'Wireframing', 'AI UX Prototyping'],
      featured: false,
      campuses: ['Calicut', 'Perinthalmanna'],
      syllabus: [
        'UX Discovery & Information Architecture',
        'Component Libraries & Auto-Layout',
        'Interactive Flows & Usability Testing',
        'Responsive Web & Mobile Handoff',
      ],
      outcomes: ['2 end-to-end product case studies', 'Scalable Figma design system'],
    },
    {
      id: 'course-video-prod',
      slug: 'video-production',
      title: 'Video Production',
      description:
        'Learn practical camera operation, studio lighting, audio capture, storyboarding, and commercial directing for brands and creators.',
      duration: '3 Months',
      skills: ['Cinema Cameras', 'Studio Lighting', 'Audio Recording', 'Storyboarding', 'Directing'],
      featured: false,
      campuses: ['Calicut', 'Perinthalmanna'],
      syllabus: [
        'Framing, Lenses & Exposure Control',
        'Three-Point & Stylized Studio Lighting',
        'Location Sound & Production Planning',
        'Commercial Shoot Execution',
      ],
      outcomes: ['Directed commercial reel', 'Production call-sheet & lighting breakdowns'],
    },
    {
      id: 'course-video-edit',
      slug: 'video-editing',
      title: 'Video Editing',
      description:
        'Craft compelling narratives with rhythmic pacing, multi-cam assembly, DaVinci color grading, sound design, and AI-assisted post workflows.',
      duration: '3 Months',
      skills: ['Premiere Pro', 'DaVinci Resolve', 'Color Grading', 'Sound Design', 'Reels & Ads'],
      featured: false,
      campuses: ['Calicut', 'Perinthalmanna'],
      syllabus: [
        'Narrative Pacing & Assembly Cuts',
        'Audio Mixing & SFX Layering',
        'Primary & Secondary Color Grading',
        'Short-Form & Documentary Delivery',
      ],
      outcomes: ['Commercial edit showreel', 'Color-graded short documentary cut'],
    },
    {
      id: 'course-vfx',
      slug: 'motion-graphics-vfx',
      title: 'Motion Graphics & VFX',
      description:
        'Build broadcast-ready motion typography, 2D/3D title sequences, green-screen compositing, tracking, and visual effects pipelines.',
      duration: '4 Months',
      skills: ['After Effects', 'Compositing', 'Motion Typography', 'Rotoscoping', 'Camera Tracking'],
      featured: false,
      campuses: ['Calicut', 'Perinthalmanna'],
      syllabus: [
        'Keyframe Curves & Kinetic Typography',
        '3D Camera Projection & Motion Tracking',
        'Chroma Keying, Roto & Clean-Plate Prep',
        'Title Sequences & Brand Motion Kits',
      ],
      outcomes: ['Motion design reel', 'Composited VFX breakdown shots'],
    },
    {
      id: 'course-ai-film',
      slug: 'ai-filmmaking',
      title: 'AI Filmmaking',
      description:
        'Direct next-generation visual stories combining generative video models, consistent character pipelines, AI voice synthesis, and traditional editing.',
      duration: '3 Months',
      skills: ['Generative Video', 'Visual Consistency', 'AI Storyboarding', 'Soundscapes', 'Post Blending'],
      featured: false,
      campuses: ['Calicut', 'Perinthalmanna'],
      syllabus: [
        'Script Breakdown & Visual Lookbooks',
        'AI Image-to-Video & Motion Control',
        'Dialogue, Foley & Music Scoring',
        'Upscaling, Grading & Final Mastering',
      ],
      outcomes: ['Original AI-directed short film', 'Reproducible generative pipeline docs'],
    },
    {
      id: 'course-digital-marketing',
      slug: 'digital-marketing',
      title: 'Digital Marketing',
      description:
        'Master search engine optimization, Meta & Google performance ads, content strategy, analytics, and AI-driven campaign optimization.',
      duration: '4 Months',
      skills: ['SEO', 'Google Ads', 'Meta Ads', 'GA4 Analytics', 'AI Copy & Funnels'],
      featured: false,
      campuses: ['Calicut', 'Perinthalmanna'],
      syllabus: [
        'Technical & On-Page SEO Architecture',
        'Paid Search & Social Campaign Strategy',
        'Conversion Tracking & Analytics Dashboards',
        'AI Automation for Content & Lead Nurturing',
      ],
      outcomes: ['Live campaign audit report', 'Full-funnel acquisition playbook'],
    },
    {
      id: 'course-freelancing',
      slug: 'freelancing',
      title: 'Freelancing',
      description:
        'Turn creative and technical skills into an independent practice with portfolio positioning, global client outreach, pricing, and delivery systems.',
      duration: '2 Months',
      skills: ['Client Acquisition', 'Pricing & Proposals', 'Portfolio Positioning', 'Contracts', 'AI Productivity'],
      featured: false,
      campuses: ['Calicut', 'Perinthalmanna'],
      syllabus: [
        'Niche Positioning & Case Study Writing',
        'Proposal Templates & Value-Based Pricing',
        'Client Onboarding & Project Management',
        'Scaling Retainers & Agency Foundations',
      ],
      outcomes: ['Client-ready portfolio & pitch deck', 'Standardized proposal & invoice toolkit'],
    },
  ];

  const projects: Project[] = [
    {
      id: 'proj-1',
      slug: 'solstice-coastal-observatory-ai-film',
      title: 'Solstice Observatory — AI Short Film',
      category: 'AI Creations',
      studentName: 'Fathima N.',
      courseTitle: 'AI Filmmaking',
      campus: 'Calicut',
      summary:
        'An atmospheric 90-second sci-fi trailer produced using consistent reference keyframes, generative motion passes, and DaVinci film emulation.',
      challenge:
        'Maintaining architectural lighting continuity and coastal weather atmosphere across 14 sequential AI-generated shots.',
      toolsUsed: ['Runway', 'Midjourney', 'DaVinci Resolve', 'ElevenLabs'],
      imageUrl: '/src/assets/images/project_ai_filmmaking_1796723168051.jpg',
      accentColor: '#07152F',
      published: true,
      createdAt: '2026-10-18T10:00:00.000Z',
    },
    {
      id: 'proj-2',
      slug: 'aether-architects-brand-identity',
      title: 'Aether Architects — Brand System',
      category: 'Branding',
      studentName: 'Riyas K.',
      courseTitle: 'Graphic Designing',
      campus: 'Perinthalmanna',
      summary:
        'Comprehensive visual identity, embossed packaging, editorial stationery, and monographic typography system for an architectural practice.',
      challenge:
        'Translating structural minimalism into tactile print collateral and digital brand guidelines.',
      toolsUsed: ['Adobe Illustrator', 'InDesign', 'Photoshop'],
      imageUrl: '/src/assets/images/project_brand_identity_1796723167862.jpg',
      accentColor: '#1E3A8A',
      published: true,
      createdAt: '2026-10-25T10:00:00.000Z',
    },
    {
      id: 'proj-3',
      slug: 'editorial-journal-responsive-uiux',
      title: 'Art & Architecture — Digital Editorial UI',
      category: 'UI/UX',
      studentName: 'Ananya M.',
      courseTitle: 'UI/UX Designing',
      campus: 'Calicut',
      summary:
        'Cross-device reading platform and design system crafted for architectural essays, interactive blueprints, and responsive tablet grids.',
      challenge:
        'Balancing dense long-form typography with stark modular photography across desktop and tablet viewports.',
      toolsUsed: ['Figma', 'Auto-Layout', 'Prototyping'],
      imageUrl: '/src/assets/images/project_uiux_product_1796723166883.jpg',
      accentColor: '#2563EB',
      published: true,
      createdAt: '2026-11-02T10:00:00.000Z',
    },
    {
      id: 'proj-4',
      slug: 'malabar-craft-exhibition-poster-series',
      title: 'Malabar Craft Biennale — Poster Series',
      category: 'Posters',
      studentName: 'Salman P.',
      courseTitle: 'Graphic Designing',
      campus: 'Calicut',
      summary:
        'Swiss-grid exhibition poster triptych combining bespoke geometric lettering with high-contrast print textures.',
      challenge:
        'Creating immediate visual hierarchy for outdoor street posters and digital event announcements.',
      toolsUsed: ['Illustrator', 'Photoshop', 'Typography'],
      accentColor: '#1D4ED8',
      published: true,
      createdAt: '2026-11-08T10:00:00.000Z',
    },
    {
      id: 'proj-5',
      slug: 'kerala-roastery-performance-campaign',
      title: 'Coastline Roasters — Growth Funnel',
      category: 'Digital Marketing',
      studentName: 'Hiba S.',
      courseTitle: 'Digital Marketing',
      campus: 'Perinthalmanna',
      summary:
        'Full-funnel Meta & Google search campaign architecture paired with technical SEO landing pages and GA4 conversion tracking.',
      challenge:
        'Structuring regional keyword clusters and creative ad testing matrices on a lean launch budget.',
      toolsUsed: ['Google Ads', 'Meta Ads Manager', 'GA4', 'Search Console'],
      accentColor: '#0F172A',
      published: true,
      createdAt: '2026-11-12T10:00:00.000Z',
    },
    {
      id: 'proj-6',
      slug: 'pulse-kinetic-title-sequence-vfx',
      title: 'Pulse Summit — Broadcast Motion & VFX',
      category: 'VFX',
      studentName: 'Arjun V.',
      courseTitle: 'Motion Graphics & VFX',
      campus: 'Calicut',
      summary:
        'Dynamic 3D camera-tracked title sequence and green-screen studio composite built for a regional design conference.',
      challenge:
        'Matching virtual volumetric lighting to live studio footage with clean matte extraction.',
      toolsUsed: ['After Effects', 'Camera Tracker', 'Premiere Pro'],
      accentColor: '#2563EB',
      published: true,
      createdAt: '2026-11-16T10:00:00.000Z',
    },
    {
      id: 'proj-7',
      slug: 'monsoon-artisan-documentary-cut',
      title: 'Monsoon Craft — Documentary Edit',
      category: 'Video Editing',
      studentName: 'Nihal T.',
      courseTitle: 'Video Editing',
      campus: 'Perinthalmanna',
      summary:
        'Four-minute documentary profile featuring multi-track ambient sound design, archival pacing, and filmic color grading.',
      challenge:
        'Sculpting a cohesive emotional arc from six hours of handheld field interviews and b-roll.',
      toolsUsed: ['Premiere Pro', 'DaVinci Resolve', 'Audition'],
      accentColor: '#1E293B',
      published: true,
      createdAt: '2026-11-20T10:00:00.000Z',
    },
    {
      id: 'proj-8',
      slug: 'nordic-botanicals-editorial-packaging',
      title: 'Kora Botanicals — Visual Packaging',
      category: 'Graphic Design',
      studentName: 'Meera R.',
      courseTitle: 'Full Stack AI Digital Marketing & Multimedia Diploma',
      campus: 'Calicut',
      summary:
        'Minimalist apothecary label system and visual direction developed from concept sketches through final print dielines.',
      challenge:
        'Communicating ingredient clarity on compact 50ml label surfaces without visual clutter.',
      toolsUsed: ['Illustrator', 'Photoshop', 'Dimension'],
      accentColor: '#07152F',
      published: true,
      createdAt: '2026-11-25T10:00:00.000Z',
    },
  ];

  const blogs: BlogPost[] = [
    {
      id: 'blog-1',
      slug: 'integrating-ai-tools-into-post-production-workflows',
      title: 'Integrating AI Tools into Modern Post-Production Workflows',
      category: 'AI Tools',
      excerpt:
        'How editors and motion designers use generative pre-visualization, automated transcription, and smart rotoscoping without losing creative control.',
      content: [
        'Modern creative studios no longer treat AI as a replacement for craftsmanship—they treat it as an accelerator for early exploration and repetitive technical tasks.',
        'In video editing and post-production suites at SISCO MEDIA SCHOOL, students first master foundational storytelling, timing, and color science before layering AI tools for rough-cut transcripts, clean-plate extensions, and sound isolation.',
        'The strongest creative professionals pair taste and directorial intent with disciplined tool fluency. When you understand why a cut works, AI helps you iterate three times faster.',
      ],
      featuredImage: '/src/assets/images/blog_ai_creative_workflow_1796723169985.jpg',
      author: 'SISCO Editorial Desk',
      publishedAt: '2026-11-28',
      readTime: '5 min read',
      seoTitle: 'Integrating AI Tools into Post-Production Workflows | SISCO MEDIA SCHOOL',
      seoDescription:
        'Practical guide on combining generative AI workflows with Premiere Pro, After Effects, and DaVinci Resolve for creative studios.',
      published: true,
    },
    {
      id: 'blog-2',
      slug: 'technical-seo-checklist-for-creative-portfolios',
      title: 'Technical SEO Checklist for Creative Agencies & Student Portfolios',
      category: 'SEO',
      excerpt:
        'Clean semantic HTML, structured JSON-LD data, fast image delivery, and search intent mapping that help creative work rank.',
      content: [
        'Designers and filmmakers often build visually striking portfolios that remain invisible to search engines because headings, metadata, and page hierarchy are overlooked.',
        'Start with clear descriptive page titles, unique meta descriptions per case study, and clean URL slugs that describe the service or project focus.',
        'Combine technical hygiene—like XML sitemaps, robots.txt directives, and Open Graph tags—with helpful editorial articles targeting real client questions.',
      ],
      author: 'SISCO Marketing Faculty',
      publishedAt: '2026-11-22',
      readTime: '4 min read',
      seoTitle: 'Technical SEO Checklist for Creative Portfolios | SISCO MEDIA SCHOOL',
      seoDescription:
        'Learn how semantic headings, Open Graph tags, JSON-LD, and sitemaps improve visibility for creative portfolios and digital agencies.',
      published: true,
    },
    {
      id: 'blog-3',
      slug: 'building-a-sustainable-freelance-career-from-kerala',
      title: 'Building a Sustainable Freelance Creative Career from Kerala',
      category: 'Freelancing',
      excerpt:
        'Positioning your niche, writing outcome-focused proposals, and managing international client retainers with clarity.',
      content: [
        'Working with global clients from Calicut or Perinthalmanna begins with clarity of positioning rather than competing on low pricing.',
        'Clients hire specialists who understand business problems: an e-commerce brand needs higher-converting product visuals and clear ad creatives, not just raw software hours.',
        'Document every project with problem-solution case studies, establish transparent milestone agreements, and keep communication structured from discovery call to final delivery.',
      ],
      author: 'Career Guidance Cell',
      publishedAt: '2026-11-15',
      readTime: '6 min read',
      seoTitle: 'Building a Freelance Creative Career | SISCO MEDIA SCHOOL',
      seoDescription:
        'Actionable strategies for creative freelancers in Kerala covering niche positioning, pricing, and international client delivery.',
      published: true,
    },
    {
      id: 'blog-4',
      slug: 'performance-marketing-creative-testing-framework',
      title: 'Why Creative Strategy Drives Performance Marketing Results',
      category: 'Digital Marketing',
      excerpt:
        'In modern ad platforms, targeting is increasingly automated—making visual hooks, copy clarity, and landing page alignment your sharpest edge.',
      content: [
        'Media buyers who separate ad setup from creative production quickly hit diminishing returns. Today, the creative asset itself does the heaviest targeting work.',
        'That is why our Full Stack AI Digital Marketing & Multimedia Diploma trains marketers to script hooks, design thumb-stopping static variations, and analyze retention drop-offs directly.',
      ],
      author: 'SISCO Marketing Faculty',
      publishedAt: '2026-11-09',
      readTime: '4 min read',
      seoTitle: 'Creative Strategy in Performance Marketing | SISCO MEDIA SCHOOL',
      seoDescription:
        'Explore how multimedia design and AI copy iteration improve Meta and Google campaign performance.',
      published: true,
    },
    {
      id: 'blog-5',
      slug: 'typography-and-grid-discipline-in-graphic-design',
      title: 'Typography & Grid Discipline: Foundations Before AI Generation',
      category: 'Graphic Design',
      excerpt:
        'Why Swiss grid systems, kerning, and contrast fundamentals remain essential even when generative design tools are on every desk.',
      content: [
        'Generative visuals can produce textures and illustrations in seconds, yet layout hierarchy still decides whether a brand looks trustworthy or amateur.',
        'Mastering baseline grids, modular scale, and restrained color proportions equips designers to direct AI outputs instead of settling for raw generations.',
      ],
      author: 'Design Studio Lead',
      publishedAt: '2026-11-03',
      readTime: '5 min read',
      seoTitle: 'Typography and Grid Discipline in Graphic Design | SISCO MEDIA SCHOOL',
      seoDescription:
        'Understand why visual hierarchy, grids, and typographic restraint matter in the era of generative AI design.',
      published: true,
    },
    {
      id: 'blog-6',
      slug: 'choosing-between-specialized-tracks-and-full-stack-diploma',
      title: 'Choosing Between a Specialized Track and an 8-Month Full Stack Diploma',
      category: 'Career Guidance',
      excerpt:
        'A practical guide for students deciding whether to focus deeply on one craft or build cross-functional multimedia and marketing fluency.',
      content: [
        'If you already know you want to specialize deeply in UI/UX or motion VFX, a focused 3-to-4-month studio track accelerates your portfolio in that single discipline.',
        'If you want versatility across design, video, AI tools, and digital marketing—ideal for agency roles, brand teams, or full-service freelancing—the 8-month Full Stack AI Digital Marketing & Multimedia Diploma connects every stage of the pipeline.',
      ],
      author: 'Academic Counseling Team',
      publishedAt: '2026-10-27',
      readTime: '4 min read',
      seoTitle: 'Course Selection Guide | SISCO MEDIA SCHOOL',
      seoDescription:
        'Compare focused creative skill tracks with the 8-month Full Stack AI Digital Marketing & Multimedia Diploma at SISCO MEDIA SCHOOL.',
      published: true,
    },
    {
      id: 'blog-7',
      slug: 'pacing-and-sound-design-secrets-for-commercial-video-editing',
      title: 'Pacing & Sound Design Principles for Commercial Video Editing',
      category: 'Video Editing',
      excerpt:
        'How J-cuts, ambient room tone, and intentional rhythmic pauses elevate brand films and short-form social reels.',
      content: [
        'Viewers often perceive audio quality before they consciously judge resolution. Clean dialogue leveling and subtle transition swooshes anchor visual cuts seamlessly.',
        'Practice cutting your timeline with the monitor muted first—and then cutting with only sound—to sharpen both visual rhythm and sonic storytelling.',
      ],
      author: 'Post-Production Faculty',
      publishedAt: '2026-10-20',
      readTime: '5 min read',
      seoTitle: 'Pacing and Sound Design in Video Editing | SISCO MEDIA SCHOOL',
      seoDescription:
        'Essential commercial video editing techniques covering J-cuts, audio layering, and rhythmic pacing.',
      published: true,
    },
  ];

  const materials: StoredStudyMaterial[] = [
    {
      id: 'mat-1',
      title: 'Full Stack AI & Multimedia Handbook (Edition 1)',
      category: 'Textbooks',
      courseTitle: 'All Courses',
      description:
        'Core academy textbook covering visual communication, brand systems, digital marketing funnels, and studio ethics.',
      fileName: 'SISCO-AI-Multimedia-Handbook.pdf',
      storedFileName: 'SISCO-AI-Multimedia-Handbook.pdf',
      fileSize: '2.4 KB',
      mimeType: 'application/pdf',
      createdAt: '2026-11-01T09:00:00.000Z',
    },
    {
      id: 'mat-2',
      title: 'Module 01: Typography, Grids & Visual Hierarchy Notes',
      category: 'PDF Notes',
      courseTitle: 'All Courses',
      description:
        'Structured lecture notes on Swiss grids, type pairing ratios, and contrast calibration for print and UI.',
      fileName: 'Module-01-Typography-Grids-Notes.pdf',
      storedFileName: 'Module-01-Typography-Grids-Notes.pdf',
      fileSize: '2.2 KB',
      mimeType: 'application/pdf',
      createdAt: '2026-11-05T09:00:00.000Z',
    },
    {
      id: 'mat-3',
      title: 'Lab Assignment 02: Brand Identity & AI Moodboard Brief',
      category: 'Assignments',
      courseTitle: 'All Courses',
      description:
        'Practical studio brief for developing a 12-page identity guideline and generative concept exploration deck.',
      fileName: 'Assignment-02-Brand-Identity-Brief.pdf',
      storedFileName: 'Assignment-02-Brand-Identity-Brief.pdf',
      fileSize: '2.1 KB',
      mimeType: 'application/pdf',
      createdAt: '2026-11-10T09:00:00.000Z',
    },
    {
      id: 'mat-4',
      title: 'Technical SEO & Analytics Audit Worksheet',
      category: 'Course Materials',
      courseTitle: 'All Courses',
      description:
        'Step-by-step audit workbook for search indexing, schema markup validation, and GA4 event planning.',
      fileName: 'SEO-Analytics-Audit-Workbook.pdf',
      storedFileName: 'SEO-Analytics-Audit-Workbook.pdf',
      fileSize: '2.2 KB',
      mimeType: 'application/pdf',
      createdAt: '2026-11-14T09:00:00.000Z',
    },
    {
      id: 'mat-5',
      title: 'Studio Session: DaVinci Resolve Primary Color Grading',
      category: 'Video Lessons',
      courseTitle: 'All Courses',
      description:
        'Recorded workshop notes and LUT pipeline guide for balancing skin tones and matching multi-camera footage.',
      fileName: 'Color-Grading-Workshop-Guide.pdf',
      storedFileName: 'Color-Grading-Workshop-Guide.pdf',
      fileSize: '2.1 KB',
      mimeType: 'application/pdf',
      videoUrl: 'https://studio.siscomediaschool.example/lessons/color-grading-fundamentals',
      createdAt: '2026-11-18T09:00:00.000Z',
    },
    {
      id: 'mat-6',
      title: 'Capstone Project Kit: Shot List & Client Pitch Deck Spec',
      category: 'Project Resources',
      courseTitle: 'All Courses',
      description:
        'Production call-sheet template, storyboard framing checklist, and viva presentation rubric.',
      fileName: 'Capstone-Project-Resource-Kit.pdf',
      storedFileName: 'Capstone-Project-Resource-Kit.pdf',
      fileSize: '2.1 KB',
      mimeType: 'application/pdf',
      createdAt: '2026-11-22T09:00:00.000Z',
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: 'notif-1',
      title: 'Mid-Term Practical Viva Schedule Released',
      message:
        'Module 01 & 02 practical viva evaluations will be conducted next week across Calicut and Perinthalmanna studios. Prepare your project files.',
      category: 'Exam',
      targetStudentId: 'all',
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: 'notif-2',
      title: 'New Study Textbook & Audit Workbook Uploaded',
      message:
        'The Full Stack AI & Multimedia Handbook and SEO Audit Workbook are now available in your protected Study Materials library.',
      category: 'Material',
      targetStudentId: 'all',
      createdAt: '2026-11-26T14:30:00.000Z',
    },
    {
      id: 'notif-3',
      title: 'Assignment 02 Submission Window Open',
      message:
        'Ensure your Brand Identity & AI Moodboard PDF brief is reviewed with your campus mentor before Friday.',
      category: 'Assignment',
      targetStudentId: 'all',
      createdAt: '2026-11-20T09:15:00.000Z',
    },
  ];

  const settings: SiteSettings = {
    schoolName: 'SISCO MEDIA SCHOOL',
    parentInstitute: 'SISCO Institute',
    heroHeading: 'Where Creativity Meets AI',
    heroSubtitle:
      'Build your future in AI, Digital Marketing, Multimedia and Creative Technology.',
    whatsappNumber: '8089412111',
    email: 'admissions@siscomediaschool.com',
    calicutAddress: '[Campus Address Placeholder — Edit in Admin Settings], Calicut, Kerala',
    perinthalmannaAddress:
      '[Campus Address Placeholder — Edit in Admin Settings], Perinthalmanna, Kerala',
    admissionBannerTitle: 'Admissions Open for Upcoming Studio Batches',
    admissionBannerText:
      'Join practical, mentor-led batches in Calicut and Perinthalmanna across our 8-Month Full Stack Diploma and specialized creative tracks.',
    testimonials: [
      {
        id: 'test-1',
        name: '[Student Name Placeholder 1]',
        role: '[Alumni Role / Freelancer — Editable in Admin]',
        course: 'Full Stack AI Digital Marketing & Multimedia Diploma',
        quote:
          '[Editable Testimonial Placeholder: Share how practical studio assignments, AI workflow training, and mentor reviews shaped your creative portfolio.]',
        isPlaceholder: true,
      },
      {
        id: 'test-2',
        name: '[Student Name Placeholder 2]',
        role: '[Alumni Role / Designer — Editable in Admin]',
        course: 'UI/UX Designing',
        quote:
          '[Editable Testimonial Placeholder: Describe your hands-on campus learning experience in Calicut or Perinthalmanna and the projects you built.]',
        isPlaceholder: true,
      },
      {
        id: 'test-3',
        name: '[Student Name Placeholder 3]',
        role: '[Alumni Role / Video Editor — Editable in Admin]',
        course: 'AI Filmmaking & Video Editing',
        quote:
          '[Editable Testimonial Placeholder: Highlight the practical camera, editing, and AI production sessions guided by SISCO Media School faculty.]',
        isPlaceholder: true,
      },
    ],
  };

  return {
    adminAccount: null,
    courses,
    projects,
    blogs,
    materials,
    students: [],
    examMarks: [],
    vivaMarks: [],
    certificates: [],
    notifications,
    enquiries: [],
    settings,
  };
}
