export interface CurriculumNavLesson {
  id: string;
  number: string;
  title: string;
  sidebarTitle?: string;
}

export interface CurriculumNavModule {
  id: string;
  order: number;
  title: string;
  sidebarTitle?: string;
  lessons: CurriculumNavLesson[];
}

export interface CurriculumNavShape {
  modules: CurriculumNavModule[];
  capstone_project: {
    id: string;
    title: string;
  };
}

export interface CurriculumStep {
  moduleId: string;
  lessonId: string;
  kind: 'lesson' | 'exercise' | 'capstone';
  moduleOrder: number | null;
  lessonNumber?: string;
  label: string;
}

export interface AdjacentCurriculumSteps {
  sequence: CurriculumStep[];
  currentIndex: number;
  prevStep: CurriculumStep | null;
  nextStep: CurriculumStep | null;
}

/**
 * Builds the complete, flat, ordered learning sequence directly from curriculum.json:
 * For each module in curriculum.modules:
 *   all lessons in module.lessons order -> module exercise ('exercise')
 * Followed by:
 *   capstone_project ('exercise')
 */
export function buildCurriculumSequence(
  curriculum: CurriculumNavShape
): CurriculumStep[] {
  const steps: CurriculumStep[] = [];

  for (const mod of curriculum.modules) {
    for (const lesson of mod.lessons || []) {
      steps.push({
        moduleId: mod.id,
        lessonId: lesson.id,
        kind: 'lesson',
        moduleOrder: mod.order,
        lessonNumber: lesson.number,
        label: lesson.sidebarTitle || lesson.title,
      });
    }

    steps.push({
      moduleId: mod.id,
      lessonId: 'exercise',
      kind: 'exercise',
      moduleOrder: mod.order,
      label: `التمرين العملي للوحدة ${mod.order}`,
    });
  }

  if (curriculum.capstone_project) {
    steps.push({
      moduleId: curriculum.capstone_project.id,
      lessonId: 'exercise',
      kind: 'capstone',
      moduleOrder: null,
      label: curriculum.capstone_project.title,
    });
  }

  return steps;
}

/**
 * Resolves the exact previous and next steps in the unified curriculum sequence
 * so Prev/Next navigation stays 100% symmetric and synced across lesson, exercise,
 * module, and capstone boundaries.
 */
export function getAdjacentCurriculumSteps(
  curriculum: CurriculumNavShape,
  activeModuleId: string,
  activeLessonId: string
): AdjacentCurriculumSteps {
  const sequence = buildCurriculumSequence(curriculum);
  const isCapstone = activeModuleId === curriculum.capstone_project?.id;

  let currentIndex = sequence.findIndex((step) =>
    isCapstone
      ? step.kind === 'capstone'
      : step.moduleId === activeModuleId && step.lessonId === activeLessonId
  );

  // Fallback to the first step of the active module if activeLessonId is unrecognized
  if (currentIndex === -1) {
    currentIndex = sequence.findIndex((step) => step.moduleId === activeModuleId);
  }

  const prevStep = currentIndex > 0 ? sequence[currentIndex - 1] : null;
  const nextStep =
    currentIndex >= 0 && currentIndex < sequence.length - 1
      ? sequence[currentIndex + 1]
      : null;

  return {
    sequence,
    currentIndex,
    prevStep,
    nextStep,
  };
}
