export type SheetResource = { id: string; title: string; url: string; active?: boolean; order?: number };
export type Lesson = { id: string; title: string; videoUrl: string; active?: boolean; order?: number; linkType?: 'youtube' | 'vimeo' | 'google-drive' | 'external' | 'other'; notes?: SheetResource[] };
export type Chapter = { id: string; title: string; lessons: Lesson[]; active?: boolean; order?: number };
export type Subject = { id: string; title: string; chapters: Chapter[]; sheets: SheetResource[]; notes?: SheetResource[]; active?: boolean; order?: number };
export type BatchTeacher = { id: string; name: string; subjects: Subject[]; active?: boolean; order?: number };
export type LearningBatch = {
  id: string;
  batchCode?: string;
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
