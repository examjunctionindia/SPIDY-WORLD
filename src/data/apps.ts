export type LearningApp = {
  name: string;
  slug: string;
  tag: string;
  mark: string;
  tone: string;
  description: string;
  intro: string;
  highlights: string[];
};

export const learningApps: LearningApp[] = [
  { name: 'SelectionWay', slug: 'selectionway', tag: 'Competitive Exams', mark: 'SW', tone: 'violet', description: 'Focused preparation for your next selection.', intro: 'A dedicated learning space for exam preparation and study resources.', highlights: ['Exam-focused learning', 'Batch and course directory', 'Study resources'] },
  { name: 'Physics Wallah', slug: 'physics-wallah', tag: 'School & Exams', mark: 'PW', tone: 'blue', description: 'Explore classes, batches and study material.', intro: 'Explore learning information and available study resources in one place.', highlights: ['Learning programs', 'Batch directory', 'Study material'] },
  { name: 'Mission Jeet', slug: 'mission-jeet', tag: 'Exam Preparation', mark: 'MJ', tone: 'green', description: 'Structured learning for ambitious students.', intro: 'A learning space organized around preparation, classes and resources.', highlights: ['Exam preparation', 'Classes and lessons', 'Learning resources'] },
  { name: 'Next Topper', slug: 'next-topper', tag: 'School Learning', mark: 'NT', tone: 'orange', description: 'Learn concepts and prepare with confidence.', intro: 'A simple place to discover school learning content and courses.', highlights: ['School learning', 'Course directory', 'Study support'] },
  { name: 'Bee Books', slug: 'bee-books', tag: 'Books & Notes', mark: 'BB', tone: 'gold', description: 'Find useful books and learning resources.', intro: 'Browse book-related information and educational resources.', highlights: ['Books and notes', 'Resource collections', 'Study material'] },
  { name: 'Master Sahab', slug: 'master-sahab', tag: 'Learning Platform', mark: 'MS', tone: 'pink', description: 'Discover lessons and classroom content.', intro: 'A dedicated space to find lessons, classes and learning content.', highlights: ['Lessons', 'Classroom content', 'Learning resources'] },\n  { name: 'UNC', slug: 'unc', tag: 'Exam Preparation', mark: 'UNC', tone: 'blue', description: 'Explore available learning programs and resources.', intro: 'A dedicated learning space for available programs and study resources.', highlights: ['Learning programs', 'Batch directory', 'Study resources'] },\n  { name: 'Futurekul', slug: 'futurekul', tag: 'School & Exams', mark: 'FK', tone: 'green', description: 'Find courses, classes and study resources.', intro: 'Explore learning programs, classes and educational resources.', highlights: ['Courses and classes', 'Batch directory', 'Study resources'] },
];

export function getLearningApp(slug: string) {
  return learningApps.find((app) => app.slug === slug);
}
