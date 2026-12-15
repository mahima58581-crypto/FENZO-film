export type SchoolGrade = 
  | 'grade_1_prim' | 'grade_2_prim' | 'grade_3_prim' | 'grade_4_prim' | 'grade_5_prim' | 'grade_6_prim'
  | 'grade_1_int'  | 'grade_2_int'  | 'grade_3_int'
  | 'grade_1_prep' | 'grade_2_prep' | 'grade_3_sci' | 'grade_3_lit';

export type CurriculumType = 'federal' | 'kurdistan';
export type EducationalBranch = 'primary' | 'intermediate' | 'scientific' | 'literary';
export type SubjectType = 'english' | 'arabic';

export interface StudentAcademyProfile {
  name: string;
  age: number;
  grade: SchoolGrade;
  curriculum: CurriculumType;
  branch: EducationalBranch;
  learningFocus: SubjectType | 'both';
  streakDays: number;
  xpPoints: number;
  completedLessons: string[];
  isOnboarded: boolean;
}

export interface Textbook {
  id: string;
  title: string;
  arabicTitle: string;
  grade: SchoolGrade;
  curriculum: CurriculumType;
  subject: SubjectType;
  coverImage: string;
  description: string;
  arabicDescription: string;
  unitsCount: number;
  author: string;
  ministryApproved: boolean;
  pagesCount: number;
}

export interface Lesson {
  id: string;
  textbookId: string;
  title: string;
  arabicTitle: string;
  unitNumber: number;
  duration: string;
  videoUrl: string;
  summary: string;
  arabicSummary: string;
  transcript: string;
  exercisesCount: number;
}

export interface QuizQuestion {
  id: string;
  lessonId: string;
  question: string;
  arabicQuestion: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  arabicExplanation: string;
}

export interface TutorMessage {
  id: string;
  sender: 'user' | 'tutor';
  text: string;
  timestamp: string;
}
