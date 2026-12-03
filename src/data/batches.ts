export type SheetResource = { id: string; title: string; url: string };
export type Lesson = { id: string; title: string; videoUrl: string; notes?: SheetResource[] };
export type Chapter = { id: string; title: string; lessons: Lesson[] };
export type Subject = { id: string; title: string; chapters: Chapter[]; sheets: SheetResource[] };
export type BatchTeacher = { id: string; name: string; subjects: Subject[] };
export type LearningBatch = {
  id: string;
  appSlug: string;
  name: string;
  thumbnail?: string;
  description: string;
  category: string;
  originalPrice?: number;
  discountedPrice?: number;
  active: boolean;
  teachers: BatchTeacher[];
};

// Keep this empty until the Owner adds real batch data. Never display invented courses.
export const learningBatches: LearningBatch[] = [];

export function getLearningBatch(appSlug: string, batchId: string) {
  return learningBatches.find((batch) => batch.appSlug === appSlug && batch.id === batchId && batch.active);
}
