import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  buildSimplePdfBuffer,
  createInitialDatabase,
  ensureStarterMaterialFiles,
  type AppDatabase,
  type StoredStudent,
  type StoredStudyMaterial,
} from './seed.ts';
import type {
  AuthUser,
  BlogCategory,
  Campus,
  MaterialCategory,
  NotificationCategory,
  ProjectCategory,
  StudentRecord,
} from '../src/types.ts';

function resolveWritableDataDir(): string {
  const candidates = [
    process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : null,
    path.resolve(process.cwd(), 'data'),
    path.resolve(os.tmpdir(), 'sisco-media-school-data'),
  ].filter((d): d is string => Boolean(d));

  for (const dir of candidates) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      const probe = path.resolve(dir, '.write-probe');
      fs.writeFileSync(probe, 'ok', 'utf8');
      fs.unlinkSync(probe);
      return dir;
    } catch {
      // Fall through to next writable directory (e.g. /tmp on Vercel)
    }
  }
  return path.resolve(os.tmpdir(), 'sisco-media-school-data');
}

const DATA_DIR = resolveWritableDataDir();
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

// Runtime-only HMAC secret fallback when SESSION_SECRET env var is unset
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_COOKIE_NAME = 'sisco_session';

const VALID_CAMPUSES: Campus[] = ['Calicut', 'Perinthalmanna'];
const VALID_PROJECT_CATEGORIES: ProjectCategory[] = [
  'Graphic Design',
  'Branding',
  'Posters',
  'Video Editing',
  'VFX',
  'UI/UX',
  'AI Creations',
  'Digital Marketing',
];
const VALID_BLOG_CATEGORIES: BlogCategory[] = [
  'AI Tools',
  'Digital Marketing',
  'Graphic Design',
  'Video Editing',
  'SEO',
  'Freelancing',
  'Career Guidance',
];
const VALID_MATERIAL_CATEGORIES: MaterialCategory[] = [
  'PDF Notes',
  'Textbooks',
  'Assignments',
  'Course Materials',
  'Video Lessons',
  'Project Resources',
];
const VALID_NOTIFICATION_CATEGORIES: NotificationCategory[] = [
  'Exam',
  'Material',
  'Assignment',
  'Course Update',
  'Result',
  'Announcement',
];

function loadStore(): AppDatabase {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialDatabase();
    ensureStarterMaterialFiles(UPLOADS_DIR, initial.materials);
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as AppDatabase;
    ensureStarterMaterialFiles(UPLOADS_DIR, parsed.materials || []);
    return parsed;
  } catch {
    const fallback = createInitialDatabase();
    ensureStarterMaterialFiles(UPLOADS_DIR, fallback.materials);
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

const db: AppDatabase = loadStore();

function saveStore() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

interface SessionPayload {
  sub: string;
  role: 'student' | 'admin';
  email: string;
  exp: number;
}

function signSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.sub || !parsed.role || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookieValue(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

function setSessionCookie(req: Request, res: Response, token: string) {
  const isHttps =
    req.secure || (req.headers['x-forwarded-proto'] as string | undefined)?.includes('https');
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'Max-Age=43200',
    isHttps ? 'Secure; SameSite=None; Partitioned' : 'SameSite=Lax',
  ].join('; ');
  res.setHeader('Set-Cookie', attrs);
}

function clearSessionCookie(req: Request, res: Response) {
  const isHttps =
    req.secure || (req.headers['x-forwarded-proto'] as string | undefined)?.includes('https');
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    isHttps ? 'Secure; SameSite=None; Partitioned' : 'SameSite=Lax',
  ].join('; ');
  res.setHeader('Set-Cookie', attrs);
}

function sanitizeStudent(student: StoredStudent): StudentRecord {
  return {
    id: student.id,
    fullName: student.fullName,
    email: student.email,
    phone: student.phone,
    studentId: student.studentId,
    course: student.course,
    campus: student.campus,
    status: student.status,
    createdAt: student.createdAt,
  };
}

function sanitizeMaterial(mat: StoredStudyMaterial) {
  return {
    id: mat.id,
    title: mat.title,
    category: mat.category,
    courseTitle: mat.courseTitle,
    description: mat.description,
    fileName: mat.fileName,
    fileSize: mat.fileSize,
    mimeType: mat.mimeType,
    videoUrl: mat.videoUrl,
    createdAt: mat.createdAt,
  };
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function isValidEmail(val: unknown): val is string {
  return typeof val === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) && val.length <= 160;
}

function isSafeString(val: unknown, min = 1, max = 500): val is string {
  return typeof val === 'string' && val.trim().length >= min && val.trim().length <= max;
}

function isSafeHttpUrl(val: unknown): boolean {
  if (typeof val !== 'string' || !val.trim()) return true;
  try {
    const parsed = new URL(val.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeImagePathOrUrl(val: unknown): boolean {
  if (typeof val !== 'string' || !val.trim()) return true;
  if (val.startsWith('/src/assets/images/')) return true;
  return isSafeHttpUrl(val);
}

function resolveBaseUrl(req: Request): string {
  const forwardedProto = (req.headers['x-forwarded-proto'] as string | undefined)
    ?.split(',')[0]
    ?.trim();
  const forwardedHost = (req.headers['x-forwarded-host'] as string | undefined)
    ?.split(',')[0]
    ?.trim();
  const requestOrigin = `${forwardedProto || req.protocol}://${forwardedHost || req.get('host')}`;
  const rawAppUrl = process.env.APP_URL?.trim();
  if (rawAppUrl && rawAppUrl !== 'MY_APP_URL' && /^https?:\/\//.test(rawAppUrl)) {
    return rawAppUrl.replace(/\/+$/, '');
  }
  return requestOrigin.replace(/\/+$/, '');
}

interface AuthenticatedRequest extends Request {
  authUser?: AuthUser;
}

function verifyCsrfIfCookieAuth(req: Request, usedBearerHeader: boolean): boolean {
  if (usedBearerHeader) return true;
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase())) return true;
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
  if (origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return false;
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const usedBearer = Boolean(header && header.startsWith('Bearer '));
  const token = usedBearer
    ? header!.slice(7).trim()
    : parseCookieValue(req.headers.cookie, SESSION_COOKIE_NAME);

  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  if (!verifyCsrfIfCookieAuth(req, usedBearer)) {
    res.status(403).json({ error: 'Cross-site request blocked' });
    return;
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid' });
    return;
  }

  if (payload.role === 'admin') {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (!envPass && !db.adminAccount) {
      res.status(401).json({ error: 'Admin account not initialized' });
      return;
    }
    req.authUser = {
      id: payload.sub,
      role: 'admin',
      fullName: db.adminAccount?.fullName || 'Academy Administrator',
      email: payload.email,
    };
    next();
    return;
  }

  const student = db.students.find((s) => s.id === payload.sub);
  if (!student) {
    res.status(401).json({ error: 'Student account not found' });
    return;
  }
  req.authUser = {
    id: student.id,
    role: 'student',
    fullName: student.fullName,
    email: student.email,
    studentId: student.studentId,
    course: student.course,
    campus: student.campus,
  };
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator access required' });
      return;
    }
    next();
  });
}

function requireStudent(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.authUser?.role !== 'student') {
      res.status(403).json({ error: 'Student access required' });
      return;
    }
    next();
  });
}

export function createApiApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // ==========================================
  // SEO: robots.txt and sitemap.xml
  // ==========================================
  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    const content = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /student',
      'Disallow: /admin',
      'Disallow: /api/',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n');
    res.type('text/plain').send(content);
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    const staticPaths = ['/', '/about', '/courses', '/projects', '/blog', '/contact'];
    const projectPaths = db.projects
      .filter((p) => p.published)
      .map((p) => `/projects/${p.slug}`);
    const blogPaths = db.blogs.filter((b) => b.published).map((b) => `/blog/${b.slug}`);

    const urls = [...staticPaths, ...projectPaths, ...blogPaths]
      .map(
        (route) =>
          `  <url>\n    <loc>${baseUrl}${route}</loc>\n    <changefreq>weekly</changefreq>\n  </url>`
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // ==========================================
  // PUBLIC CONTENT ENDPOINTS
  // ==========================================
  app.get('/api/public/home', (_req, res) => {
    res.json({
      settings: db.settings,
      courses: db.courses,
      projects: db.projects.filter((p) => p.published),
      blogs: db.blogs.filter((b) => b.published),
    });
  });

  app.get('/api/public/courses', (_req, res) => {
    res.json({ courses: db.courses });
  });

  app.get('/api/public/projects', (_req, res) => {
    res.json({ projects: db.projects.filter((p) => p.published) });
  });

  app.get('/api/public/projects/:slug', (req, res) => {
    const project = db.projects.find((p) => p.slug === req.params.slug && p.published);
    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    res.json({ project });
  });

  app.get('/api/public/blog', (_req, res) => {
    res.json({ blogs: db.blogs.filter((b) => b.published) });
  });

  app.get('/api/public/blog/:slug', (req, res) => {
    const post = db.blogs.find((b) => b.slug === req.params.slug && b.published);
    if (!post) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }
    const related = db.blogs
      .filter((b) => b.published && b.id !== post.id && b.category === post.category)
      .slice(0, 3);
    res.json({ post, related });
  });

  app.post('/api/public/enquiries', (req, res) => {
    const { name, phone, email, course, campus, message } = req.body || {};
    if (!isSafeString(name, 2, 120)) {
      res.status(400).json({ error: 'Please enter your full name (2–120 characters).' });
      return;
    }
    if (!isSafeString(phone, 7, 25)) {
      res.status(400).json({ error: 'Please enter a valid phone or WhatsApp number.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!isSafeString(course, 2, 140)) {
      res.status(400).json({ error: 'Please select an interested course.' });
      return;
    }
    if (!VALID_CAMPUSES.includes(campus)) {
      res.status(400).json({ error: 'Please choose either Calicut or Perinthalmanna campus.' });
      return;
    }
    if (!isSafeString(message, 2, 1500)) {
      res.status(400).json({ error: 'Please include a short message (2–1500 characters).' });
      return;
    }

    const enquiry = {
      id: `enq-${crypto.randomUUID()}`,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      course: course.trim(),
      campus,
      message: message.trim(),
      status: 'New' as const,
      createdAt: new Date().toISOString(),
    };
    db.enquiries.unshift(enquiry);
    saveStore();
    res.status(201).json({ enquiry });
  });

  // ==========================================
  // AUTHENTICATION ENDPOINTS
  // ==========================================
  app.get('/api/auth/admin-status', (_req, res) => {
    const envPassConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const claimed = Boolean(db.adminAccount?.passwordHash);
    res.json({
      configured: envPassConfigured || claimed,
      envOverride: envPassConfigured,
      claimed,
    });
  });

  app.post('/api/auth/admin-claim', (req, res) => {
    const envPassConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    if (envPassConfigured || db.adminAccount) {
      res.status(409).json({
        error: 'Administrator credentials are already configured. Please sign in.',
      });
      return;
    }

    const { fullName, email, password } = req.body || {};
    if (!isSafeString(fullName, 2, 100)) {
      res.status(400).json({ error: 'Administrator name must be 2–100 characters.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid administrator email.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Administrator password must be at least 8 characters.' });
      return;
    }

    db.adminAccount = {
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: hashPassword(password),
      claimedAt: new Date().toISOString(),
    };
    saveStore();

    const user: AuthUser = {
      id: 'admin-primary',
      role: 'admin',
      fullName: db.adminAccount.fullName,
      email: db.adminAccount.email,
    };
    const token = signSessionToken({
      sub: user.id,
      role: 'admin',
      email: user.email,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    });
    setSessionCookie(req, res, token);
    res.status(201).json({ token, user });
  });

  app.post('/api/auth/admin-login', (req, res) => {
    const { email, password } = req.body || {};
    if (typeof password !== 'string' || !password) {
      res.status(400).json({ error: 'Password / passcode is required.' });
      return;
    }

    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      if (!timingSafeStringEqual(password, envPass)) {
        res.status(401).json({ error: 'Invalid administrator credentials.' });
        return;
      }
      const adminEmail = isValidEmail(email)
        ? email.trim().toLowerCase()
        : db.adminAccount?.email || 'admin@siscomediaschool.com';
      const user: AuthUser = {
        id: 'admin-primary',
        role: 'admin',
        fullName: db.adminAccount?.fullName || 'Academy Administrator',
        email: adminEmail,
      };
      const token = signSessionToken({
        sub: user.id,
        role: 'admin',
        email: user.email,
        exp: Date.now() + 1000 * 60 * 60 * 12,
      });
      setSessionCookie(req, res, token);
      res.json({ token, user });
      return;
    }

    if (!db.adminAccount) {
      res.status(409).json({
        error: 'Admin account not yet claimed. Complete the first-run Admin Setup.',
      });
      return;
    }

    if (!isValidEmail(email) || email.trim().toLowerCase() !== db.adminAccount.email) {
      res.status(401).json({ error: 'Invalid administrator email or password.' });
      return;
    }

    if (!verifyPassword(password, db.adminAccount.passwordHash)) {
      res.status(401).json({ error: 'Invalid administrator email or password.' });
      return;
    }

    const user: AuthUser = {
      id: 'admin-primary',
      role: 'admin',
      fullName: db.adminAccount.fullName,
      email: db.adminAccount.email,
    };
    const token = signSessionToken({
      sub: user.id,
      role: 'admin',
      email: user.email,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    });
    setSessionCookie(req, res, token);
    res.json({ token, user });
  });

  app.post('/api/auth/student-register', (req, res) => {
    const { fullName, email, phone, studentId, course, campus, password } = req.body || {};

    if (!isSafeString(fullName, 2, 120)) {
      res.status(400).json({ error: 'Full name must be 2–120 characters.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!isSafeString(phone, 7, 25)) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (!isSafeString(studentId, 3, 40) || !/^[a-zA-Z0-9_-]+$/.test(studentId.trim())) {
      res.status(400).json({
        error: 'Student ID must be 3–40 alphanumeric characters (letters, numbers, - or _).',
      });
      return;
    }
    if (!isSafeString(course, 2, 140)) {
      res.status(400).json({ error: 'Please select your enrolled course.' });
      return;
    }
    if (!VALID_CAMPUSES.includes(campus)) {
      res.status(400).json({ error: 'Please select either Calicut or Perinthalmanna campus.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedStudentId = studentId.trim().toUpperCase();

    if (db.students.some((s) => s.email === normalizedEmail)) {
      res.status(409).json({ error: 'A student account with this email already exists.' });
      return;
    }
    if (db.students.some((s) => s.studentId.toUpperCase() === normalizedStudentId)) {
      res.status(409).json({ error: 'This Student ID is already registered.' });
      return;
    }

    const student: StoredStudent = {
      id: `stu-${crypto.randomUUID()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      studentId: normalizedStudentId,
      course: course.trim(),
      campus,
      status: 'Active',
      passwordHash: hashPassword(password),
      readNotificationIds: [],
      createdAt: new Date().toISOString(),
    };

    db.students.unshift(student);
    saveStore();

    const user: AuthUser = {
      id: student.id,
      role: 'student',
      fullName: student.fullName,
      email: student.email,
      studentId: student.studentId,
      course: student.course,
      campus: student.campus,
    };
    const token = signSessionToken({
      sub: student.id,
      role: 'student',
      email: student.email,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    });
    setSessionCookie(req, res, token);
    res.status(201).json({ token, user });
  });

  app.post('/api/auth/student-login', (req, res) => {
    const { identifier, password } = req.body || {};
    if (!isSafeString(identifier, 3, 160) || typeof password !== 'string' || !password) {
      res.status(400).json({ error: 'Email or Student ID and password are required.' });
      return;
    }

    const lookup = identifier.trim().toLowerCase();
    const student = db.students.find(
      (s) => s.email === lookup || s.studentId.toLowerCase() === lookup
    );

    if (!student || !verifyPassword(password, student.passwordHash)) {
      res.status(401).json({ error: 'Invalid Student ID / Email or password.' });
      return;
    }

    const user: AuthUser = {
      id: student.id,
      role: 'student',
      fullName: student.fullName,
      email: student.email,
      studentId: student.studentId,
      course: student.course,
      campus: student.campus,
    };
    const token = signSessionToken({
      sub: student.id,
      role: 'student',
      email: student.email,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    });
    setSessionCookie(req, res, token);
    res.json({ token, user });
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.authUser });
  });

  // ==========================================
  // PROTECTED STUDENT PORTAL ENDPOINTS
  // ==========================================
  app.get('/api/student/dashboard', requireStudent, (req: AuthenticatedRequest, res) => {
    const student = db.students.find((s) => s.id === req.authUser?.id);
    if (!student) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const course = db.courses.find((c) => c.title === student.course) || null;
    const materials = db.materials
      .filter((m) => m.courseTitle === 'All Courses' || m.courseTitle === student.course)
      .map(sanitizeMaterial);

    const examMarks = db.examMarks.filter((m) => m.studentId === student.id);
    const vivaMarks = db.vivaMarks.filter((v) => v.studentId === student.id);
    const certificates = db.certificates.filter((c) => c.studentId === student.id);
    const notifications = db.notifications
      .filter((n) => n.targetStudentId === 'all' || n.targetStudentId === student.id)
      .map((n) => ({
        ...n,
        isRead: student.readNotificationIds.includes(n.id),
      }));

    res.json({
      profile: sanitizeStudent(student),
      course,
      materials,
      examMarks,
      vivaMarks,
      certificates,
      notifications,
    });
  });

  app.post(
    '/api/student/notifications/:id/read',
    requireStudent,
    (req: AuthenticatedRequest, res) => {
      const student = db.students.find((s) => s.id === req.authUser?.id);
      if (!student) {
        res.status(404).json({ error: 'Student not found' });
        return;
      }
      const notifId = String(req.params.id);
      const exists = db.notifications.some(
        (n) => n.id === notifId && (n.targetStudentId === 'all' || n.targetStudentId === student.id)
      );
      if (!exists) {
        res.status(404).json({ error: 'Notification not found' });
        return;
      }
      if (!student.readNotificationIds.includes(notifId)) {
        student.readNotificationIds.push(notifId);
        saveStore();
      }
      res.json({ ok: true });
    }
  );

  // Protected Material Download (Students + Admins only, strict course & path confinement)
  app.get('/api/materials/:id/download', requireAuth, (req: AuthenticatedRequest, res) => {
    const material = db.materials.find((m) => m.id === req.params.id);
    if (!material) {
      res.status(404).json({ error: 'Study material not found' });
      return;
    }

    if (req.authUser?.role === 'student') {
      const student = db.students.find((s) => s.id === req.authUser?.id);
      if (
        !student ||
        (material.courseTitle !== 'All Courses' && material.courseTitle !== student.course)
      ) {
        res.status(403).json({ error: 'You do not have access to materials for this course.' });
        return;
      }
    }

    const safeFileName = path.basename(material.storedFileName);
    const resolvedPath = path.resolve(UPLOADS_DIR, safeFileName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid file path' });
      return;
    }

    if (!fs.existsSync(resolvedPath)) {
      ensureStarterMaterialFiles(UPLOADS_DIR, [material]);
    }

    res.setHeader('Content-Type', material.mimeType || 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${material.fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}"`
    );
    res.sendFile(resolvedPath);
  });

  // ==========================================
  // ADMIN DASHBOARD ENDPOINTS
  // ==========================================
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({
      students: db.students.map(sanitizeStudent),
      courses: db.courses,
      materials: db.materials.map(sanitizeMaterial),
      examMarks: db.examMarks,
      vivaMarks: db.vivaMarks,
      certificates: db.certificates,
      notifications: db.notifications,
      projects: db.projects,
      blogs: db.blogs,
      enquiries: db.enquiries,
      settings: db.settings,
    });
  });

  // Students Management
  app.post('/api/admin/students', requireAdmin, (req, res) => {
    const { fullName, email, phone, studentId, course, campus, password, status } = req.body || {};
    if (!isSafeString(fullName, 2, 120) || !isValidEmail(email) || !isSafeString(phone, 7, 25)) {
      res.status(400).json({ error: 'Invalid student name, email, or phone.' });
      return;
    }
    if (!isSafeString(studentId, 3, 40) || !/^[a-zA-Z0-9_-]+$/.test(studentId.trim())) {
      res.status(400).json({ error: 'Student ID must be alphanumeric (- or _ allowed).' });
      return;
    }
    if (!isSafeString(course, 2, 140) || !VALID_CAMPUSES.includes(campus)) {
      res.status(400).json({ error: 'Valid course and campus are required.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: 'Initial student password must be at least 8 characters.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedStudentId = studentId.trim().toUpperCase();
    if (
      db.students.some(
        (s) => s.email === normalizedEmail || s.studentId.toUpperCase() === normalizedStudentId
      )
    ) {
      res.status(409).json({ error: 'Email or Student ID already exists.' });
      return;
    }

    const student: StoredStudent = {
      id: `stu-${crypto.randomUUID()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      studentId: normalizedStudentId,
      course: course.trim(),
      campus,
      status: ['Active', 'Pending', 'Completed'].includes(status) ? status : 'Active',
      passwordHash: hashPassword(password),
      readNotificationIds: [],
      createdAt: new Date().toISOString(),
    };
    db.students.unshift(student);
    saveStore();
    res.status(201).json({ student: sanitizeStudent(student) });
  });

  app.put('/api/admin/students/:id', requireAdmin, (req, res) => {
    const student = db.students.find((s) => s.id === req.params.id);
    if (!student) {
      res.status(404).json({ error: 'Student not found' });
      return;
    }
    const { fullName, phone, course, campus, status } = req.body || {};
    if (isSafeString(fullName, 2, 120)) student.fullName = fullName.trim();
    if (isSafeString(phone, 7, 25)) student.phone = phone.trim();
    if (isSafeString(course, 2, 140)) student.course = course.trim();
    if (VALID_CAMPUSES.includes(campus)) student.campus = campus;
    if (['Active', 'Pending', 'Completed'].includes(status)) student.status = status;
    saveStore();
    res.json({ student: sanitizeStudent(student) });
  });

  app.delete('/api/admin/students/:id', requireAdmin, (req, res) => {
    const idx = db.students.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Student not found' });
      return;
    }
    const removed = db.students.splice(idx, 1)[0];
    db.examMarks = db.examMarks.filter((m) => m.studentId !== removed.id);
    db.vivaMarks = db.vivaMarks.filter((v) => v.studentId !== removed.id);
    db.certificates = db.certificates.filter((c) => c.studentId !== removed.id);
    saveStore();
    res.json({ ok: true });
  });

  // Courses Management
  app.post('/api/admin/courses', requireAdmin, (req, res) => {
    const { title, description, duration, skills, featured, campuses, syllabus, outcomes } =
      req.body || {};
    if (!isSafeString(title, 3, 140) || !isSafeString(description, 10, 1000)) {
      res.status(400).json({ error: 'Course title and description are required.' });
      return;
    }
    if (!isSafeString(duration, 2, 40)) {
      res.status(400).json({ error: 'Course duration is required.' });
      return;
    }
    const course = {
      id: `course-${crypto.randomUUID().slice(0, 8)}`,
      slug: `${slugify(title)}-${crypto.randomUUID().slice(0, 4)}`,
      title: title.trim(),
      description: description.trim(),
      duration: duration.trim(),
      skills: Array.isArray(skills) ? skills.map(String).filter(Boolean).slice(0, 12) : [],
      featured: Boolean(featured),
      campuses:
        Array.isArray(campuses) && campuses.length > 0
          ? campuses.filter((c): c is Campus => VALID_CAMPUSES.includes(c))
          : (['Calicut', 'Perinthalmanna'] as Campus[]),
      syllabus: Array.isArray(syllabus) ? syllabus.map(String).filter(Boolean).slice(0, 15) : [],
      outcomes: Array.isArray(outcomes) ? outcomes.map(String).filter(Boolean).slice(0, 10) : [],
    };
    db.courses.push(course);
    saveStore();
    res.status(201).json({ course });
  });

  app.put('/api/admin/courses/:id', requireAdmin, (req, res) => {
    const course = db.courses.find((c) => c.id === req.params.id);
    if (!course) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }
    const { title, description, duration, skills, featured, campuses, syllabus, outcomes } =
      req.body || {};
    if (isSafeString(title, 3, 140)) course.title = title.trim();
    if (isSafeString(description, 10, 1000)) course.description = description.trim();
    if (isSafeString(duration, 2, 40)) course.duration = duration.trim();
    if (Array.isArray(skills)) course.skills = skills.map(String).filter(Boolean).slice(0, 12);
    if (typeof featured === 'boolean') course.featured = featured;
    if (Array.isArray(campuses)) {
      const valid = campuses.filter((c): c is Campus => VALID_CAMPUSES.includes(c));
      if (valid.length > 0) course.campuses = valid;
    }
    if (Array.isArray(syllabus)) course.syllabus = syllabus.map(String).filter(Boolean).slice(0, 15);
    if (Array.isArray(outcomes)) course.outcomes = outcomes.map(String).filter(Boolean).slice(0, 10);
    saveStore();
    res.json({ course });
  });

  app.delete('/api/admin/courses/:id', requireAdmin, (req, res) => {
    const idx = db.courses.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }
    db.courses.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  // Study Material & Textbook Management
  app.post('/api/admin/materials', requireAdmin, (req, res) => {
    const { title, category, courseTitle, description, fileName, fileContentBase64, videoUrl } =
      req.body || {};
    if (!isSafeString(title, 2, 160) || !VALID_MATERIAL_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Valid material title and category are required.' });
      return;
    }
    if (!isSafeString(courseTitle, 2, 140) || !isSafeString(description, 4, 600)) {
      res.status(400).json({ error: 'Course assignment and description are required.' });
      return;
    }
    if (!isSafeHttpUrl(videoUrl)) {
      res.status(400).json({ error: 'Video URL must be a valid http(s) link.' });
      return;
    }

    const id = `mat-${crypto.randomUUID().slice(0, 8)}`;
    const rawFileName = isSafeString(fileName, 1, 120)
      ? path.basename(fileName.trim()).replace(/[^a-zA-Z0-9._-]/g, '_')
      : `${slugify(title)}.pdf`;
    const storedFileName = `${id}-${rawFileName}`;
    const targetPath = path.resolve(UPLOADS_DIR, storedFileName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid filename' });
      return;
    }

    let fileBuffer: Buffer;
    let mimeType = 'application/pdf';
    if (typeof fileContentBase64 === 'string' && fileContentBase64.trim().length > 0) {
      const cleaned = fileContentBase64.replace(/^data:([^;]+);base64,/, (_, mime) => {
        mimeType = mime;
        return '';
      });
      fileBuffer = Buffer.from(cleaned, 'base64');
      if (fileBuffer.byteLength > 5 * 1024 * 1024) {
        res.status(400).json({ error: 'Uploaded file must be 5 MB or smaller.' });
        return;
      }
    } else {
      fileBuffer = buildSimplePdfBuffer(`SISCO MEDIA SCHOOL - ${title.trim()}`, [
        `Category: ${category}`,
        `Course: ${courseTitle.trim()}`,
        '----------------------------------------------------------------------',
        description.trim(),
        '',
        'Uploaded via SISCO MEDIA SCHOOL Admin Portal.',
      ]);
    }

    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    fs.writeFileSync(targetPath, fileBuffer);
    const sizeKb = Math.max(1, Math.round(fileBuffer.byteLength / 1024));

    const material: StoredStudyMaterial = {
      id,
      title: title.trim(),
      category,
      courseTitle: courseTitle.trim(),
      description: description.trim(),
      fileName: rawFileName,
      storedFileName,
      fileSize: sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`,
      mimeType,
      videoUrl: typeof videoUrl === 'string' && videoUrl.trim() ? videoUrl.trim() : undefined,
      createdAt: new Date().toISOString(),
    };

    db.materials.unshift(material);
    saveStore();
    res.status(201).json({ material: sanitizeMaterial(material) });
  });

  app.delete('/api/admin/materials/:id', requireAdmin, (req, res) => {
    const idx = db.materials.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Material not found' });
      return;
    }
    const [removed] = db.materials.splice(idx, 1);
    const targetPath = path.resolve(UPLOADS_DIR, path.basename(removed.storedFileName));
    if (targetPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    saveStore();
    res.json({ ok: true });
  });

  // Exam Marks Management
  app.post('/api/admin/exam-marks', requireAdmin, (req, res) => {
    const { studentId, subject, exam, marksObtained, maxMarks } = req.body || {};
    if (!db.students.some((s) => s.id === studentId)) {
      res.status(400).json({ error: 'Selected student does not exist.' });
      return;
    }
    if (!isSafeString(subject, 2, 120) || !isSafeString(exam, 2, 120)) {
      res.status(400).json({ error: 'Subject and exam name are required.' });
      return;
    }
    const obtained = Number(marksObtained);
    const max = Number(maxMarks);
    if (!Number.isFinite(obtained) || !Number.isFinite(max) || max <= 0 || obtained < 0 || obtained > max) {
      res.status(400).json({ error: 'Marks obtained must be between 0 and maximum marks.' });
      return;
    }
    const record = {
      id: `exm-${crypto.randomUUID().slice(0, 8)}`,
      studentId,
      subject: subject.trim(),
      exam: exam.trim(),
      marksObtained: obtained,
      maxMarks: max,
      updatedAt: new Date().toISOString(),
    };
    db.examMarks.unshift(record);
    saveStore();
    res.status(201).json({ examMark: record });
  });

  app.put('/api/admin/exam-marks/:id', requireAdmin, (req, res) => {
    const record = db.examMarks.find((m) => m.id === req.params.id);
    if (!record) {
      res.status(404).json({ error: 'Exam mark record not found' });
      return;
    }
    const { subject, exam, marksObtained, maxMarks } = req.body || {};
    if (isSafeString(subject, 2, 120)) record.subject = subject.trim();
    if (isSafeString(exam, 2, 120)) record.exam = exam.trim();
    const obtained = marksObtained !== undefined ? Number(marksObtained) : record.marksObtained;
    const max = maxMarks !== undefined ? Number(maxMarks) : record.maxMarks;
    if (!Number.isFinite(obtained) || !Number.isFinite(max) || max <= 0 || obtained < 0 || obtained > max) {
      res.status(400).json({ error: 'Invalid marks values.' });
      return;
    }
    record.marksObtained = obtained;
    record.maxMarks = max;
    record.updatedAt = new Date().toISOString();
    saveStore();
    res.json({ examMark: record });
  });

  app.delete('/api/admin/exam-marks/:id', requireAdmin, (req, res) => {
    const idx = db.examMarks.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Exam mark record not found' });
      return;
    }
    db.examMarks.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  // Viva Marks Management
  app.post('/api/admin/viva-marks', requireAdmin, (req, res) => {
    const { studentId, module, vivaMarks, maxMarks, resultStatus } = req.body || {};
    if (!db.students.some((s) => s.id === studentId)) {
      res.status(400).json({ error: 'Selected student does not exist.' });
      return;
    }
    if (!isSafeString(module, 2, 140)) {
      res.status(400).json({ error: 'Module name is required.' });
      return;
    }
    const obtained = Number(vivaMarks);
    const max = Number(maxMarks);
    if (!Number.isFinite(obtained) || !Number.isFinite(max) || max <= 0 || obtained < 0 || obtained > max) {
      res.status(400).json({ error: 'Viva marks must be between 0 and maximum marks.' });
      return;
    }
    const status = ['Pass', 'Distinction', 'Needs Improvement', 'Pending'].includes(resultStatus)
      ? resultStatus
      : 'Pass';
    const record = {
      id: `viva-${crypto.randomUUID().slice(0, 8)}`,
      studentId,
      module: module.trim(),
      vivaMarks: obtained,
      maxMarks: max,
      resultStatus: status,
      updatedAt: new Date().toISOString(),
    };
    db.vivaMarks.unshift(record);
    saveStore();
    res.status(201).json({ vivaMark: record });
  });

  app.put('/api/admin/viva-marks/:id', requireAdmin, (req, res) => {
    const record = db.vivaMarks.find((v) => v.id === req.params.id);
    if (!record) {
      res.status(404).json({ error: 'Viva mark record not found' });
      return;
    }
    const { module, vivaMarks, maxMarks, resultStatus } = req.body || {};
    if (isSafeString(module, 2, 140)) record.module = module.trim();
    const obtained = vivaMarks !== undefined ? Number(vivaMarks) : record.vivaMarks;
    const max = maxMarks !== undefined ? Number(maxMarks) : record.maxMarks;
    if (!Number.isFinite(obtained) || !Number.isFinite(max) || max <= 0 || obtained < 0 || obtained > max) {
      res.status(400).json({ error: 'Invalid viva marks values.' });
      return;
    }
    record.vivaMarks = obtained;
    record.maxMarks = max;
    if (['Pass', 'Distinction', 'Needs Improvement', 'Pending'].includes(resultStatus)) {
      record.resultStatus = resultStatus;
    }
    record.updatedAt = new Date().toISOString();
    saveStore();
    res.json({ vivaMark: record });
  });

  app.delete('/api/admin/viva-marks/:id', requireAdmin, (req, res) => {
    const idx = db.vivaMarks.findIndex((v) => v.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Viva mark record not found' });
      return;
    }
    db.vivaMarks.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  // Certificates Management
  app.post('/api/admin/certificates', requireAdmin, (req, res) => {
    const { studentId, title, courseTitle, issuedDate, certificateCode } = req.body || {};
    if (!db.students.some((s) => s.id === studentId)) {
      res.status(400).json({ error: 'Selected student does not exist.' });
      return;
    }
    if (!isSafeString(title, 3, 140) || !isSafeString(courseTitle, 2, 140)) {
      res.status(400).json({ error: 'Certificate title and course are required.' });
      return;
    }
    const cert = {
      id: `cert-${crypto.randomUUID().slice(0, 8)}`,
      studentId,
      title: title.trim(),
      courseTitle: courseTitle.trim(),
      issuedDate: isSafeString(issuedDate, 4, 30)
        ? issuedDate.trim()
        : new Date().toISOString().slice(0, 10),
      certificateCode: isSafeString(certificateCode, 3, 60)
        ? certificateCode.trim().toUpperCase()
        : `SISCO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    };
    db.certificates.unshift(cert);
    saveStore();
    res.status(201).json({ certificate: cert });
  });

  app.delete('/api/admin/certificates/:id', requireAdmin, (req, res) => {
    const idx = db.certificates.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Certificate not found' });
      return;
    }
    db.certificates.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  // Notification Management
  app.post('/api/admin/notifications', requireAdmin, (req, res) => {
    const { title, message, category, targetStudentId } = req.body || {};
    if (
      !isSafeString(title, 3, 140) ||
      !isSafeString(message, 4, 800) ||
      !VALID_NOTIFICATION_CATEGORIES.includes(category)
    ) {
      res.status(400).json({ error: 'Valid notification title, message, and category required.' });
      return;
    }
    const target =
      targetStudentId === 'all' || db.students.some((s) => s.id === targetStudentId)
        ? targetStudentId
        : 'all';
    const notif = {
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      title: title.trim(),
      message: message.trim(),
      category,
      targetStudentId: target,
      createdAt: new Date().toISOString(),
    };
    db.notifications.unshift(notif);
    saveStore();
    res.status(201).json({ notification: notif });
  });

  app.delete('/api/admin/notifications/:id', requireAdmin, (req, res) => {
    const idx = db.notifications.findIndex((n) => n.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Notification not found' });
      return;
    }
    db.notifications.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  // Blog Management
  app.post('/api/admin/blogs', requireAdmin, (req, res) => {
    const {
      title,
      category,
      excerpt,
      content,
      featuredImage,
      author,
      readTime,
      seoTitle,
      seoDescription,
      published,
    } = req.body || {};
    if (!isSafeString(title, 3, 160) || !VALID_BLOG_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Valid blog title and category are required.' });
      return;
    }
    if (!isSafeString(excerpt, 10, 400) || !isSafeImagePathOrUrl(featuredImage)) {
      res.status(400).json({ error: 'Valid excerpt and safe image URL are required.' });
      return;
    }
    const paragraphs = Array.isArray(content)
      ? content.map(String).filter((p) => p.trim().length > 0)
      : typeof content === 'string'
        ? content
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean)
        : [];
    if (paragraphs.length === 0) {
      res.status(400).json({ error: 'Article content is required.' });
      return;
    }

    const post = {
      id: `blog-${crypto.randomUUID().slice(0, 8)}`,
      slug: `${slugify(title)}-${crypto.randomUUID().slice(0, 4)}`,
      title: title.trim(),
      category,
      excerpt: excerpt.trim(),
      content: paragraphs,
      featuredImage:
        typeof featuredImage === 'string' && featuredImage.trim() ? featuredImage.trim() : undefined,
      author: isSafeString(author, 2, 80) ? author.trim() : 'SISCO Editorial Desk',
      publishedAt: new Date().toISOString().slice(0, 10),
      readTime: isSafeString(readTime, 2, 30) ? readTime.trim() : '4 min read',
      seoTitle: isSafeString(seoTitle, 3, 160)
        ? seoTitle.trim()
        : `${title.trim()} | SISCO MEDIA SCHOOL`,
      seoDescription: isSafeString(seoDescription, 10, 260)
        ? seoDescription.trim()
        : excerpt.trim().slice(0, 160),
      published: published !== false,
    };
    db.blogs.unshift(post);
    saveStore();
    res.status(201).json({ post });
  });

  app.put('/api/admin/blogs/:id', requireAdmin, (req, res) => {
    const post = db.blogs.find((b) => b.id === req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Blog post not found' });
      return;
    }
    const { title, category, excerpt, content, author, seoTitle, seoDescription, published } =
      req.body || {};
    if (isSafeString(title, 3, 160)) post.title = title.trim();
    if (VALID_BLOG_CATEGORIES.includes(category)) post.category = category;
    if (isSafeString(excerpt, 10, 400)) post.excerpt = excerpt.trim();
    if (Array.isArray(content) && content.length > 0) {
      post.content = content.map(String).filter((p) => p.trim().length > 0);
    } else if (typeof content === 'string' && content.trim().length > 0) {
      const paragraphs = content
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
      if (paragraphs.length > 0) post.content = paragraphs;
    }
    if (isSafeString(author, 2, 80)) post.author = author.trim();
    if (isSafeString(seoTitle, 3, 160)) post.seoTitle = seoTitle.trim();
    if (isSafeString(seoDescription, 10, 260)) post.seoDescription = seoDescription.trim();
    if (typeof published === 'boolean') post.published = published;
    saveStore();
    res.json({ post });
  });

  app.delete('/api/admin/blogs/:id', requireAdmin, (req, res) => {
    const idx = db.blogs.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Blog post not found' });
      return;
    }
    db.blogs.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  // Project Gallery Management
  app.post('/api/admin/projects', requireAdmin, (req, res) => {
    const {
      title,
      category,
      studentName,
      courseTitle,
      campus,
      summary,
      challenge,
      toolsUsed,
      imageUrl,
      published,
    } = req.body || {};
    if (!isSafeString(title, 3, 160) || !VALID_PROJECT_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Valid project title and category are required.' });
      return;
    }
    if (!isSafeString(studentName, 2, 100) || !VALID_CAMPUSES.includes(campus)) {
      res.status(400).json({ error: 'Student creator name and campus are required.' });
      return;
    }
    if (!isSafeString(summary, 10, 600) || !isSafeImagePathOrUrl(imageUrl)) {
      res.status(400).json({ error: 'Project summary and safe image URL are required.' });
      return;
    }

    const project = {
      id: `proj-${crypto.randomUUID().slice(0, 8)}`,
      slug: `${slugify(title)}-${crypto.randomUUID().slice(0, 4)}`,
      title: title.trim(),
      category,
      studentName: studentName.trim(),
      courseTitle: isSafeString(courseTitle, 2, 140) ? courseTitle.trim() : 'Multimedia Diploma',
      campus,
      summary: summary.trim(),
      challenge: isSafeString(challenge, 5, 600) ? challenge.trim() : summary.trim(),
      toolsUsed: Array.isArray(toolsUsed)
        ? toolsUsed.map(String).filter(Boolean).slice(0, 10)
        : [],
      imageUrl: typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl.trim() : undefined,
      accentColor: '#2563EB',
      published: published !== false,
      createdAt: new Date().toISOString(),
    };
    db.projects.unshift(project);
    saveStore();
    res.status(201).json({ project });
  });

  app.put('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const project = db.projects.find((p) => p.id === req.params.id);
    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    const { title, category, studentName, campus, summary, published } = req.body || {};
    if (isSafeString(title, 3, 160)) project.title = title.trim();
    if (VALID_PROJECT_CATEGORIES.includes(category)) project.category = category;
    if (isSafeString(studentName, 2, 100)) project.studentName = studentName.trim();
    if (VALID_CAMPUSES.includes(campus)) project.campus = campus;
    if (isSafeString(summary, 10, 600)) project.summary = summary.trim();
    if (typeof published === 'boolean') project.published = published;
    saveStore();
    res.json({ project });
  });

  app.delete('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const idx = db.projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    db.projects.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  // Enquiries Status Update
  app.put('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const enquiry = db.enquiries.find((e) => e.id === req.params.id);
    if (!enquiry) {
      res.status(404).json({ error: 'Enquiry not found' });
      return;
    }
    const { status } = req.body || {};
    if (['New', 'Contacted', 'Enrolled'].includes(status)) {
      enquiry.status = status;
      saveStore();
    }
    res.json({ enquiry });
  });

  // Website Settings Management
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const incoming = req.body || {};
    if (isSafeString(incoming.heroHeading, 3, 140)) db.settings.heroHeading = incoming.heroHeading.trim();
    if (isSafeString(incoming.heroSubtitle, 5, 300)) db.settings.heroSubtitle = incoming.heroSubtitle.trim();
    if (isSafeString(incoming.whatsappNumber, 7, 25)) db.settings.whatsappNumber = incoming.whatsappNumber.trim();
    if (isValidEmail(incoming.email)) db.settings.email = incoming.email.trim().toLowerCase();
    if (isSafeString(incoming.calicutAddress, 4, 240)) db.settings.calicutAddress = incoming.calicutAddress.trim();
    if (isSafeString(incoming.perinthalmannaAddress, 4, 240)) {
      db.settings.perinthalmannaAddress = incoming.perinthalmannaAddress.trim();
    }
    if (isSafeString(incoming.admissionBannerTitle, 3, 160)) {
      db.settings.admissionBannerTitle = incoming.admissionBannerTitle.trim();
    }
    if (isSafeString(incoming.admissionBannerText, 5, 400)) {
      db.settings.admissionBannerText = incoming.admissionBannerText.trim();
    }
    if (Array.isArray(incoming.testimonials)) {
      db.settings.testimonials = incoming.testimonials.slice(0, 12).map((t: Record<string, unknown>, i: number) => ({
        id: typeof t.id === 'string' ? t.id : `test-${i + 1}`,
        name: isSafeString(t.name, 1, 100) ? t.name.trim() : '[Student Name Placeholder]',
        role: isSafeString(t.role, 1, 100) ? t.role.trim() : '[Role Placeholder]',
        course: isSafeString(t.course, 1, 140) ? t.course.trim() : 'SISCO Media School',
        quote: isSafeString(t.quote, 5, 600) ? t.quote.trim() : '[Testimonial Placeholder]',
        isPlaceholder: Boolean(t.isPlaceholder),
      }));
    }
    saveStore();
    res.json({ settings: db.settings });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  return app;
}
