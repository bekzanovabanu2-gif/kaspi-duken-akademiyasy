export type StudentScheduleItem = {
  id: string;
  lesson_date: string;
  start_time: string;
  topic: string;
  format: string;
  status: string;
};

export type StudentPortalLesson = {
  id: string;
  title: string;
  description: string;
  duration: number;
  videoName: string | null;
  videoUrl: string | null;
  content: string;
  resources: { id: string; title: string; url: string }[];
};

export type StudentPortalMaterial = {
  id: string;
  title: string;
  description: string;
  category: string;
  url: string;
};

export type StudentPortalData = {
  student: { id: string; name: string };
  schedule: StudentScheduleItem[];
  lessons: StudentPortalLesson[];
  materials: StudentPortalMaterial[];
};
