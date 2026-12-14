import { ModuleValidationSummary } from '../types/jira';

export interface CurriculumUnitLike {
  id: string;
  lessons?: { id: string }[];
}

export interface CurriculumLike {
  modules: CurriculumUnitLike[];
  capstone_project: { id: string };
}

export interface UnitProgress {
  completedLessons: number;
  totalLessons: number;
  exercisePassed: boolean;
  hasGradedExercise: boolean;
  completedItems: number;
  totalItems: number;
  percentage: number;
  isFullyCompleted: boolean;
}

export interface OverallCourseProgress {
  completedItems: number;
  totalItems: number;
  percentage: number;
}

export function toggleLessonInList(completedLessonIds: string[], lessonId: string): string[] {
  if (!lessonId || lessonId === 'exercise') return completedLessonIds;
  return completedLessonIds.includes(lessonId)
    ? completedLessonIds.filter((id) => id !== lessonId)
    : [...completedLessonIds, lessonId];
}

export function calculateUnitProgress(
  unit: CurriculumUnitLike,
  completedLessonIds: string[],
  validationSummary?: ModuleValidationSummary
): UnitProgress {
  const lessons = unit.lessons || [];
  const completedLessons = lessons.filter((l) => completedLessonIds.includes(l.id)).length;
  const totalLessons = lessons.length;
  const hasGradedExercise = unit.id !== 'module-0' && unit.id !== 'module-0b';
  const exercisePassed = Boolean(validationSummary?.allPassed);

  const totalItems = hasGradedExercise ? totalLessons + 1 : totalLessons;
  const completedItems = hasGradedExercise
    ? completedLessons + (exercisePassed ? 1 : 0)
    : completedLessons;
  const percentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  return {
    completedLessons,
    totalLessons,
    exercisePassed,
    hasGradedExercise,
    completedItems,
    totalItems,
    percentage,
    isFullyCompleted: totalItems > 0 && completedItems === totalItems,
  };
}

export function calculateOverallCourseProgress(
  curriculum: CurriculumLike,
  completedLessonIds: string[],
  validationByModule: Record<string, ModuleValidationSummary>
): OverallCourseProgress {
  let completedItems = 0;
  let totalItems = 0;

  for (const mod of curriculum.modules) {
    const unitProg = calculateUnitProgress(mod, completedLessonIds, validationByModule[mod.id]);
    completedItems += unitProg.completedItems;
    totalItems += unitProg.totalItems;
  }

  // Include Capstone Project as 1 graded item
  totalItems += 1;
  if (validationByModule[curriculum.capstone_project.id]?.allPassed) {
    completedItems += 1;
  }

  const percentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  return {
    completedItems,
    totalItems,
    percentage,
  };
}
