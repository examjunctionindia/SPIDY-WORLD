export type LearningApp = {
  name: string;
  slug: string;
  tag: string;
  mark: string;
  logo?: string;
  tone: string;
  description: string;
  intro: string;
  highlights: string[];
};

// Public app directory reconstructed from the supplied Study Bee screenshots.
// The four currently active apps are kept at the top; remaining apps stay below.
export const learningApps: LearningApp[] = [
  { name: 'SelectionWay', slug: 'selectionway', logo: '/app-logos/selectionway.svg', tag: 'Competitive Exams', mark: 'SW', tone: 'violet', description: 'Focused preparation for your next selection.', intro: 'A dedicated learning space for exam preparation and study resources.', highlights: ['Exam-focused learning', 'Batch and course directory', 'Study resources'] },
  { name: 'CarrierWill', slug: 'carrierwill', logo: '/app-logos/carrierwill.svg', tag: 'Career & Exams', mark: 'CW', tone: 'blue', description: 'Explore career guidance and exam preparation resources.', intro: 'A dedicated learning space for career-focused preparation and study resources.', highlights: ['Career guidance', 'Exam preparation', 'Study resources'] },
  { name: 'Vidyagram', slug: 'vidyagram', logo: '/app-logos/vidyagram.svg', tag: 'Education', mark: 'VG', tone: 'green', description: 'Explore educational courses and learning resources.', intro: 'A dedicated space to discover educational content and learning resources.', highlights: ['Educational content', 'Courses and classes', 'Study resources'] },
  { name: 'Parmar SSC', slug: 'parmar-ssc', logo: '/app-logos/parmar-ssc.svg', tag: 'SSC Preparation', mark: 'PS', tone: 'gold', description: 'Explore SSC exam preparation and study resources.', intro: 'A dedicated learning space for SSC preparation and related study resources.', highlights: ['SSC preparation', 'Courses and batches', 'Study resources'] },
  { name: 'Physics Wallah', slug: 'physics-wallah', tag: 'School & Exams', mark: 'PW', tone: 'blue', description: 'Explore classes, batches and study material.', intro: 'Explore learning information and available study resources in one place.', highlights: ['Learning programs', 'Batch directory', 'Study material'] },
  { name: 'Mission Jeet', slug: 'mission-jeet', tag: 'Exam Preparation', mark: 'MJ', tone: 'green', description: 'Structured learning for ambitious students.', intro: 'A learning space organized around preparation, classes and resources.', highlights: ['Exam preparation', 'Classes and lessons', 'Learning resources'] },
  { name: 'Next Topper', slug: 'next-topper', tag: 'School Learning', mark: 'NT', tone: 'orange', description: 'Learn concepts and prepare with confidence.', intro: 'A simple place to discover school learning content and courses.', highlights: ['School learning', 'Course directory', 'Study support'] },
  { name: 'Bee Books', slug: 'bee-books', tag: 'Books & Notes', mark: 'BB', tone: 'gold', description: 'Find useful books and learning resources.', intro: 'Browse book-related information and educational resources.', highlights: ['Books and notes', 'Resource collections', 'Study material'] },
  { name: 'Master Sahab', slug: 'master-sahab', tag: 'Learning Platform', mark: 'MS', tone: 'pink', description: 'Discover lessons and classroom content.', intro: 'A dedicated space to find lessons, classes and learning content.', highlights: ['Lessons', 'Classroom content', 'Learning resources'] },
  { name: 'UNC', slug: 'unc', tag: 'Exam Preparation', mark: 'UNC', tone: 'blue', description: 'Explore available learning programs and resources.', intro: 'A dedicated learning space for available programs and study resources.', highlights: ['Learning programs', 'Batch directory', 'Study resources'] },
  { name: 'Futurekul', slug: 'futurekul', tag: 'School & Exams', mark: 'FK', tone: 'green', description: 'Find courses, classes and study resources.', intro: 'Explore learning programs, classes and educational resources.', highlights: ['Courses and classes', 'Batch directory', 'Study resources'] },
  { name: 'S & F', slug: 's-and-f', tag: 'Learning Platform', mark: 'S&F', tone: 'gold', description: 'Explore S & F learning resources.', intro: 'A directory entry restored from the supplied Study Bee reference.', highlights: ['Learning resources', 'Courses', 'Study material'] },
  { name: 'Yes Officer', slug: 'yes-officer', tag: 'Competitive Exams', mark: 'YO', tone: 'blue', description: 'Explore Yes Officer learning resources.', intro: 'A directory entry restored from the supplied Study Bee reference.', highlights: ['Exam preparation', 'Courses', 'Study resources'] },
  { name: 'UNC Offline', slug: 'unc-offline', tag: 'Offline Learning', mark: 'UO', tone: 'gold', description: 'Explore UNC offline learning information.', intro: 'A directory entry restored from the supplied Study Bee reference.', highlights: ['Offline learning', 'Study support', 'Information'] },
  { name: 'Rojgar W/ Ankit', slug: 'rojgar-with-ankit', tag: 'Career & Exams', mark: 'RA', tone: 'red', description: 'Explore career and exam preparation resources.', intro: 'A directory entry restored from the supplied Study Bee reference.', highlights: ['Career updates', 'Exam preparation', 'Learning resources'] },
  { name: 'Selection Bee', slug: 'selection-bee', tag: 'Competitive Exams', mark: 'SB', tone: 'blue', description: 'Explore Selection Bee study resources.', intro: 'A directory entry restored from the supplied Study Bee reference.', highlights: ['Exam preparation', 'Study resources', 'Learning support'] },
  { name: 'Vibrant Academy', slug: 'vibrant-academy', tag: 'Academy', mark: 'VA', tone: 'orange', description: 'Explore Vibrant Academy learning resources.', intro: 'A directory entry restored from the supplied Study Bee reference.', highlights: ['Courses', 'Classes', 'Study resources'] },
  { name: 'Sachin Academy', slug: 'sachin-academy', tag: 'Academy', mark: 'SA', tone: 'blue', description: 'Explore Sachin Academy learning resources.', intro: 'A directory entry restored from the supplied Study Bee reference.', highlights: ['Courses', 'Classes', 'Study resources'] },
];

export function getLearningApp(slug: string) {
  return learningApps.find((app) => app.slug === slug);
}
