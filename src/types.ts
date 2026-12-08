export type Campus = 'Calicut' | 'Perinthalmanna';

export type UserRole = 'student' | 'admin';

export interface AuthUser {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  studentId?: string;
  course?: string;
  campus?: Campus;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  duration: string;
  skills: string[];
  featured: boolean;
  campuses: Campus[];
  syllabus: string[];
  outcomes: string[];
}

export type ProjectCategory =
  | 'Graphic Design'
  | 'Branding'
  | 'Posters'
  | 'Video Editing'
  | 'VFX'
  | 'UI/UX'
  | 'AI Creations'
  | 'Digital Marketing';

export interface Project {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  studentName: string;
  courseTitle: string;
  campus: Campus;
  summary: string;
  challenge: string;
  toolsUsed: string[];
  imageUrl?: string;
  accentColor: string;
  published: boolean;
  createdAt: string;
}

export type BlogCategory =
  | 'AI Tools'
  | 'Digital Marketing'
  | 'Graphic Design'
  | 'Video Editing'
  | 'SEO'
  | 'Freelancing'
  | 'Career Guidance';

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: BlogCategory;
  excerpt: string;
  content: string[];
  featuredImage?: string;
  author: string;
  publishedAt: string;
  readTime: string;
  seoTitle: string;
  seoDescription: string;
  published: boolean;
}

export type MaterialCategory =
  | 'PDF Notes'
  | 'Textbooks'
  | 'Assignments'
  | 'Course Materials'
  | 'Video Lessons'
  | 'Project Resources';

export interface StudyMaterial {
  id: string;
  title: string;
  category: MaterialCategory;
  courseTitle: string;
  description: string;
  fileName: string;
  fileSize: string;
  mimeType: string;
  videoUrl?: string;
  createdAt: string;
}

export interface StudentRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  studentId: string;
  course: string;
  campus: Campus;
  status: 'Active' | 'Pending' | 'Completed';
  createdAt: string;
}

export interface ExamMark {
  id: string;
  studentId: string;
  subject: string;
  exam: string;
  marksObtained: number;
  maxMarks: number;
  updatedAt: string;
}

export interface VivaMark {
  id: string;
  studentId: string;
  module: string;
  vivaMarks: number;
  maxMarks: number;
  resultStatus: 'Pass' | 'Distinction' | 'Needs Improvement' | 'Pending';
  updatedAt: string;
}

export interface Certificate {
  id: string;
  studentId: string;
  title: string;
  courseTitle: string;
  issuedDate: string;
  certificateCode: string;
}

export type NotificationCategory =
  | 'Exam'
  | 'Material'
  | 'Assignment'
  | 'Course Update'
  | 'Result'
  | 'Announcement';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  targetStudentId: string;
  createdAt: string;
  isRead?: boolean;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  course: string;
  campus: Campus;
  message: string;
  status: 'New' | 'Contacted' | 'Enrolled';
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  course: string;
  isPlaceholder: boolean;
}

export interface SiteSettings {
  schoolName: string;
  parentInstitute: string;
  heroHeading: string;
  heroSubtitle: string;
  whatsappNumber: string;
  email: string;
  calicutAddress: string;
  perinthalmannaAddress: string;
  admissionBannerTitle: string;
  admissionBannerText: string;
  testimonials: Testimonial[];
}

export interface StudentDashboardPayload {
  profile: StudentRecord;
  course: Course | null;
  materials: StudyMaterial[];
  examMarks: ExamMark[];
  vivaMarks: VivaMark[];
  notifications: NotificationItem[];
  certificates: Certificate[];
}
