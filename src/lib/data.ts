// Phase 3: Public website and programme catalogue
//
// Typed data-access layer for public-facing content. Uses the Supabase client
// when configured, falling back to clearly labelled mock data otherwise.
//
// Draft/archived items are always excluded from public results.

import { supabase, isSupabaseReady } from '@/lib/supabase'
import { MOCK_ASSESSMENTS, MOCK_ASSESSMENT_ATTEMPTS, MOCK_ASSESSMENT_GRADES, MOCK_ASSESSMENT_SCENARIOS, MOCK_CHALLENGES, MOCK_CHALLENGE_TASKS, MOCK_COURSES, MOCK_ENROLMENTS, MOCK_FINAL_PROJECTS, MOCK_FINAL_PROJECT_REVIEWS, MOCK_LEARNER_CHALLENGE_PROGRESS, MOCK_LESSON_COMPLETIONS, MOCK_MODULES, MOCK_PORTFOLIO_ITEMS, MOCK_PROGRAMMES, MOCK_RUBRICS, MOCK_RUBRIC_CRITERIA, MOCK_VIDEO_PLAYBACK } from '@/mock/data'
import type { Database } from '@/lib/database'

type Programme = Database['public']['Tables']['programmes']['Row']
type Course = Database['public']['Tables']['courses']['Row']
type Module = Database['public']['Tables']['modules']['Row']
type Lesson = Database['public']['Tables']['lessons']['Row']
type LessonResource = Database['public']['Tables']['lesson_resources']['Row']
type CourseVersion = Database['public']['Tables']['course_versions']['Row']
type Cohort = Database['public']['Tables']['cohorts']['Row']
type Challenge = Database['public']['Tables']['challenges']['Row']
type ChallengeTask = Database['public']['Tables']['challenge_tasks']['Row']
type LearnerChallengeProgress = Database['public']['Tables']['learner_challenge_progress']['Row']
type LessonCompletion = Database['public']['Tables']['lesson_completions']['Row']
type ModuleProgress = Database['public']['Views']['module_progress']['Row']
type CourseProgress = Database['public']['Views']['course_progress']['Row']
type VideoPlaybackProgress = Database['public']['Tables']['video_playback_progress']['Row']
type Assessment = Database['public']['Tables']['assessments']['Row']
type AssessmentScenario = Database['public']['Tables']['assessment_scenarios']['Row']
type AssessmentAttempt = Database['public']['Tables']['assessment_attempts']['Row']
type AssessmentAnswer = Database['public']['Tables']['assessment_answers']['Row']
type Rubric = Database['public']['Tables']['rubrics']['Row']
type RubricCriterion = Database['public']['Tables']['rubric_criteria']['Row']
type AssessmentGrade = Database['public']['Tables']['assessment_grades']['Row']
export type PortfolioItem = Database['public']['Tables']['portfolio_items']['Row']
type FinalProject = Database['public']['Tables']['final_projects']['Row']
type FinalProjectReview = Database['public']['Tables']['final_project_reviews']['Row']

export interface DataSource {
  kind: 'supabase' | 'mock'
}

export interface ProgrammesResult {
  programmes: Programme[]
  source: DataSource
  error?: string | null
}

// Fetch published programmes (draft/archived excluded). Falls back to mock data
// when Supabase is not configured or the programmes table is not yet migrated.
export async function getProgrammes(): Promise<ProgrammesResult> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('programmes')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false })

      if (!error && data) {
        return { programmes: data as Programme[], source: { kind: 'supabase' } }
      }
    } catch {
      // Table may not be migrated yet — fall through to mock.
    }
  }

  return {
    programmes: MOCK_PROGRAMMES.filter((p) => p.status === 'published') as Programme[],
    source: { kind: 'mock' },
  }
}

// Fetch ALL programmes (including drafts/archived) for admin management.
// Surfaces database errors instead of swallowing them.
export async function getAdminProgrammes(): Promise<ProgrammesResult> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('programmes')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data) {
        return { programmes: data as Programme[], source: { kind: 'supabase' } }
      }
      if (error) return { programmes: [], error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        programmes: [],
        error: err instanceof Error ? err.message : 'Failed to load programmes.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { programmes: [], error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// --- Cohorts -----------------------------------------------------------------

export async function getCohorts(): Promise<{ cohorts: Cohort[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('cohorts')
        .select('*')
        .order('start_date', { ascending: true })

      if (!error && data) {
        return { cohorts: data as Cohort[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return { cohorts: [], source: { kind: 'mock' } }
}

export async function createCohort(
  input: Omit<Database['public']['Tables']['cohorts']['Insert'], 'id'>,
): Promise<{ cohort: Cohort | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('cohorts')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { cohort: data as Cohort, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { cohort: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { cohort: null, error: err instanceof Error ? err.message : 'Failed to create cohort.', source: { kind: 'supabase' } }
    }
  }

  const newCohort: Cohort = {
    ...(input as Cohort),
    id: 'cohort-' + Date.now(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  return { cohort: newCohort, error: null, source: { kind: 'mock' } }
}

export async function updateCohort(
  cohortId: string,
  input: Database['public']['Tables']['cohorts']['Update'],
): Promise<{ cohort: Cohort | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('cohorts')
        .update(input as never)
        .eq('id', cohortId)
        .select()
        .single()

      if (!error && data) {
        return { cohort: data as Cohort, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { cohort: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { cohort: null, error: err instanceof Error ? err.message : 'Failed to update cohort.', source: { kind: 'supabase' } }
    }
  }
  return { cohort: null, error: null, source: { kind: 'mock' } }
}

export async function deleteCohort(
  cohortId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('cohorts').delete().eq('id', cohortId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete cohort.', source: { kind: 'supabase' } }
    }
  }
  return { error: null, source: { kind: 'mock' } }
}

// Fetch a single published programme by slug. Draft/archived excluded.
export async function getProgrammeBySlug(slug: string): Promise<{ programme: Programme | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('programmes')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .single()

      if (!error && data) {
        return { programme: data as Programme, source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  const programme =
    MOCK_PROGRAMMES.find((p) => p.slug === slug && p.status === 'published') as Programme | null
  return { programme, source: { kind: 'mock' } }
}

// Fetch published courses (draft/archived excluded). Falls back to mock data.
export async function getCourses(): Promise<{ courses: Course[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false })

      if (!error && data) {
        return { courses: data as Course[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return { courses: [], source: { kind: 'mock' } }
}

// Fetch ALL courses (including drafts/archived) for admin management.
// Surfaces database errors instead of swallowing them.
export async function getAdminCourses(): Promise<{ courses: Course[]; source: DataSource; error?: string | null }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data) {
        return { courses: data as Course[], source: { kind: 'supabase' } }
      }
      if (error) return { courses: [], error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        courses: [],
        error: err instanceof Error ? err.message : 'Failed to load courses.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { courses: [], error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// Fetch published modules for a course. Falls back to mock data.
export async function getModules(courseId: string): Promise<{ modules: Module[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('modules')
        .select('*')
        .eq('course_id', courseId)
        .order('position', { ascending: true })

      if (!error && data) {
        return { modules: data as Module[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return { modules: [], source: { kind: 'mock' } }
}

// Fetch published lessons for a module. Falls back to mock data.
export async function getLessons(moduleId: string): Promise<{ lessons: Lesson[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('lessons')
        .select('*')
        .eq('module_id', moduleId)
        .order('position', { ascending: true })

      if (!error && data) {
        return { lessons: data as Lesson[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return { lessons: [], source: { kind: 'mock' } }
}

// Fetch ALL modules for a course (admin management).
export async function getAdminModules(
  courseId: string,
): Promise<{ modules: Module[]; source: DataSource; error?: string | null }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('modules')
        .select('*')
        .eq('course_id', courseId)
        .order('position', { ascending: true })

      if (!error && data) {
        return { modules: data as Module[], source: { kind: 'supabase' } }
      }
      if (error) return { modules: [], error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        modules: [],
        error: err instanceof Error ? err.message : 'Failed to load modules.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { modules: [], error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// Fetch ALL lessons for a module (admin management).
export async function getAdminLessons(
  moduleId: string,
): Promise<{ lessons: Lesson[]; source: DataSource; error?: string | null }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('lessons')
        .select('*')
        .eq('module_id', moduleId)
        .order('position', { ascending: true })

      if (!error && data) {
        return { lessons: data as Lesson[], source: { kind: 'supabase' } }
      }
      if (error) return { lessons: [], error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        lessons: [],
        error: err instanceof Error ? err.message : 'Failed to load lessons.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { lessons: [], error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// Fetch resources for a lesson. Falls back to mock data.
export async function getLessonResources(
  lessonId: string,
): Promise<{ resources: LessonResource[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('lesson_resources')
        .select('*')
        .eq('lesson_id', lessonId)
        .order('created_at', { ascending: true })

      if (!error && data) {
        return { resources: data as LessonResource[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return { resources: [], source: { kind: 'mock' } }
}

// Fetch the latest published version of a course. Falls back to mock data.
export async function getLatestPublishedCourseVersion(
  courseId: string,
): Promise<{ version: CourseVersion | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('course_versions')
        .select('*')
        .eq('course_id', courseId)
        .not('published_at', 'is', null)
        .order('published_at', { ascending: false })
        .limit(1)
        .single()

      if (!error && data) {
        return { version: data as CourseVersion, source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return { version: null, source: { kind: 'mock' } }
}

// --- Challenges --------------------------------------------------------------

// Fetch challenges. Staff see all; public sees only active challenges for
// published programmes. Falls back to mock data when Supabase is not ready.
export async function getChallenges(): Promise<{ challenges: Challenge[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('challenges')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data) {
        return { challenges: data as Challenge[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return {
    challenges: MOCK_CHALLENGES as Challenge[],
    source: { kind: 'mock' },
  }
}

// Fetch a single challenge by id.
export async function getChallenge(
  challengeId: string,
): Promise<{ challenge: Challenge | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('challenges')
        .select('*')
        .eq('id', challengeId)
        .single()

      if (!error && data) {
        return { challenge: data as Challenge, source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  const challenge =
    MOCK_CHALLENGES.find((c) => c.id === challengeId) as Challenge | null
  return { challenge, source: { kind: 'mock' } }
}

// Create a new challenge (admin).
export async function createChallenge(
  input: Omit<Database['public']['Tables']['challenges']['Insert'], 'id'>,
): Promise<{ challenge: Challenge | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('challenges')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { challenge: data as Challenge, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { challenge: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { challenge: null, error: err instanceof Error ? err.message : 'Failed to create challenge.', source: { kind: 'supabase' } }
    }
  }

  const newChallenge: Challenge = {
    ...(input as Challenge),
    id: 'chal-' + Date.now(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  return { challenge: newChallenge, error: null, source: { kind: 'mock' } }
}

// Update an existing challenge (admin).
export async function updateChallenge(
  challengeId: string,
  input: Database['public']['Tables']['challenges']['Update'],
): Promise<{ challenge: Challenge | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('challenges')
        .update(input as never)
        .eq('id', challengeId)
        .select()
        .single()

      if (!error && data) {
        return { challenge: data as Challenge, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { challenge: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { challenge: null, error: err instanceof Error ? err.message : 'Failed to update challenge.', source: { kind: 'supabase' } }
    }
  }

  const challenge = MOCK_CHALLENGES.find((c) => c.id === challengeId) as Challenge | null
  if (!challenge) {
    return { challenge: null, error: 'Challenge not found.', source: { kind: 'mock' } }
  }
  return { challenge: { ...challenge, ...input, updated_at: new Date().toISOString() }, error: null, source: { kind: 'mock' } }
}

// Delete a challenge (admin).
export async function deleteChallenge(
  challengeId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('challenges').delete().eq('id', challengeId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete challenge.', source: { kind: 'supabase' } }
    }
  }
  return { error: null, source: { kind: 'mock' } }
}

// --- Challenge tasks ---------------------------------------------------------

// Fetch tasks for a challenge, ordered by day number.
export async function getChallengeTasks(
  challengeId: string,
): Promise<{ tasks: ChallengeTask[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('challenge_tasks')
        .select('*')
        .eq('challenge_id', challengeId)
        .order('day_number', { ascending: true })

      if (!error && data) {
        return { tasks: data as ChallengeTask[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return {
    tasks: MOCK_CHALLENGE_TASKS.filter((t) => t.challenge_id === challengeId) as ChallengeTask[],
    source: { kind: 'mock' },
  }
}

// Create a challenge task (admin).
export async function createChallengeTask(
  input: Omit<Database['public']['Tables']['challenge_tasks']['Insert'], 'id'>,
): Promise<{ task: ChallengeTask | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('challenge_tasks')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { task: data as ChallengeTask, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { task: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { task: null, error: err instanceof Error ? err.message : 'Failed to create task.', source: { kind: 'supabase' } }
    }
  }

  const newTask: ChallengeTask = {
    ...(input as ChallengeTask),
    id: 'task-' + Date.now(),
    created_at: new Date().toISOString(),
  }
  return { task: newTask, error: null, source: { kind: 'mock' } }
}

// Update a challenge task (admin).
export async function updateChallengeTask(
  taskId: string,
  input: Database['public']['Tables']['challenge_tasks']['Update'],
): Promise<{ task: ChallengeTask | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('challenge_tasks')
        .update(input as never)
        .eq('id', taskId)
        .select()
        .single()

      if (!error && data) {
        return { task: data as ChallengeTask, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { task: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { task: null, error: err instanceof Error ? err.message : 'Failed to update task.', source: { kind: 'supabase' } }
    }
  }

  const task = MOCK_CHALLENGE_TASKS.find((t) => t.id === taskId) as ChallengeTask | null
  if (!task) {
    return { task: null, error: 'Task not found.', source: { kind: 'mock' } }
  }
  return { task: { ...task, ...input }, error: null, source: { kind: 'mock' } }
}

// Delete a challenge task (admin).
export async function deleteChallengeTask(
  taskId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('challenge_tasks').delete().eq('id', taskId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete task.', source: { kind: 'supabase' } }
    }
  }
  return { error: null, source: { kind: 'mock' } }
}

// --- Learner challenge progress / check-ins ----------------------------------

// Fetch challenge progress for a learner's enrolment.
export async function getLearnerChallengeProgress(
  enrolmentId: string,
): Promise<{ progress: LearnerChallengeProgress[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('learner_challenge_progress')
        .select('*')
        .eq('enrolment_id', enrolmentId)
        .order('created_at', { ascending: true })

      if (!error && data) {
        return { progress: data as LearnerChallengeProgress[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return {
    progress: MOCK_LEARNER_CHALLENGE_PROGRESS.filter((p) => p.enrolment_id === enrolmentId) as LearnerChallengeProgress[],
    source: { kind: 'mock' },
  }
}

// Enrolment-gated check-in for a learner task. Only allowed when the enrolment
// is active and the task belongs to an active challenge.
export async function checkInChallengeTask(
  enrolmentId: string,
  taskId: string,
): Promise<{ progress: LearnerChallengeProgress | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      // First verify the learner can check in via the DB helper.
      const { data: allowed, error: rpcError } = await (supabase as any).rpc(
        'learner_can_check_in',
        { enrolment_id: enrolmentId, task_id: taskId },
      )
      if (rpcError) throw rpcError
      if (!allowed) {
        return { progress: null, error: 'Check-in not allowed for this enrolment/task.', source: { kind: 'supabase' } }
      }

      const { data, error } = await supabase
        .from('learner_challenge_progress')
        .upsert(
          {
            enrolment_id: enrolmentId,
            task_id: taskId,
            status: 'completed',
            checked_in_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          } as any,
          { onConflict: 'enrolment_id, task_id' },
        )
        .select()
        .single()

      if (!error && data) {
        return { progress: data as LearnerChallengeProgress, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { progress: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { progress: null, error: err instanceof Error ? err.message : 'Failed to check in.', source: { kind: 'supabase' } }
    }
  }

  // Mock: allow check-in in preview mode.
  const existing = MOCK_LEARNER_CHALLENGE_PROGRESS.find(
    (p) => p.enrolment_id === enrolmentId && p.task_id === taskId,
  )
  if (existing) {
    return {
      progress: { ...existing, status: 'completed', checked_in_at: new Date().toISOString() },
      error: null,
      source: { kind: 'mock' },
    }
  }
  return {
    progress: {
      id: 'prog-' + Date.now(),
      enrolment_id: enrolmentId,
      challenge_id: '',
      task_id: taskId,
      status: 'completed',
      checked_in_at: new Date().toISOString(),
      evidence_url: null,
      notes: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    error: null,
    source: { kind: 'mock' },
  }
}

// --- Student progress --------------------------------------------------------

export interface EnrolledCourse {
  course: Course
  modules: Module[]
  progress: CourseProgress | null
}

export async function getEnrolledCourses(
  profileId: string,
): Promise<{ courses: EnrolledCourse[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data: enrolments, error: eError } = await supabase
        .from('enrolments')
        .select('*')
        .eq('profile_id', profileId)
        .eq('status', 'active')

      if (!eError && enrolments) {
        const courses: EnrolledCourse[] = []
        const enrolmentList = (enrolments ?? []) as { programme_id: string }[]
        for (const enrolment of enrolmentList) {
          const { data: courseData, error: cError } = await supabase
            .from('courses')
            .select('*')
            .eq('programme_id', enrolment.programme_id)
            .eq('status', 'published')

          if (!cError && courseData) {
            for (const course of (courseData as unknown as Course[])) {
              const { data: modules } = await supabase
                .from('modules')
                .select('*')
                .eq('course_id', course.id)
                .order('position', { ascending: true })

              let progress: CourseProgress | null = null
              const { data: progData, error: pError } = await supabase
                .from('course_progress')
                .select('*')
                .eq('profile_id', profileId)
                .eq('course_id', course.id)
                .single()

              if (!pError && progData) {
                progress = progData as CourseProgress
              }

              courses.push({
                course: course as Course,
                modules: (modules ?? []) as Module[],
                progress,
              })
            }
          }
        }
        return { courses, source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return {
    courses: MOCK_ENROLMENTS.flatMap((enrolment) =>
      MOCK_COURSES.filter((c) => c.programme_id === enrolment.programme_id).map((course) => ({
        course: course as Course,
        modules: (MOCK_MODULES.filter((m) => m.course_id === course.id) ?? []) as Module[],
        progress: null,
      })),
    ),
    source: { kind: 'mock' },
  }
}

export async function getCourseLessons(
  courseId: string,
): Promise<{ modules: Module[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data: modules, error: mError } = await supabase
        .from('modules')
        .select('*, lessons(*)')
        .eq('course_id', courseId)
        .order('position', { ascending: true })

      if (!mError && modules) {
        return { modules: modules as Module[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return {
    modules: (MOCK_MODULES.filter((m) => m.course_id === courseId) ?? []) as Module[],
    source: { kind: 'mock' },
  }
}

export async function getLessonCompletion(profileId: string,
  lessonId: string,
): Promise<{ completed: boolean; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data: completed, error } = await (supabase as any).rpc(
        'lesson_is_completed',
        { profile_id: profileId, lesson_id: lessonId },
      )
      if (!error) {
        return { completed: Boolean(completed), source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  const completed = MOCK_LESSON_COMPLETIONS.some(
    (lc) => lc.profile_id === profileId && lc.lesson_id === lessonId,
  )
  return { completed, source: { kind: 'mock' } }
}

export async function markLessonComplete(
  profileId: string,
  lessonId: string,
): Promise<{ completion: LessonCompletion | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('lesson_completions')
        .upsert(
          {
            profile_id: profileId,
            lesson_id: lessonId,
            completed_at: new Date().toISOString(),
          } as never,
          { onConflict: 'profile_id, lesson_id' },
        )
        .select()
        .single()

      if (!error && data) {
        return { completion: data as LessonCompletion, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { completion: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        completion: null,
        error: err instanceof Error ? err.message : 'Failed to mark lesson complete.',
        source: { kind: 'supabase' },
      }
    }
  }

  const completion: LessonCompletion = {
    id: 'lc-' + Date.now(),
    profile_id: profileId,
    lesson_id: lessonId,
    completed_at: new Date().toISOString(),
  }
  return { completion, error: null, source: { kind: 'mock' } }
}

export async function getModuleProgress(
  profileId: string,
  moduleId: string,
): Promise<{ progress: ModuleProgress | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await (supabase as any).rpc(
        'module_progress_pct',
        { profile_id: profileId, module_id: moduleId },
      )
      if (!error) {
        return {
          progress: {
            profile_id: profileId,
            module_id: moduleId,
            completed_count: 0,
            total_count: 0,
            progress_pct: Number(data),
          } as ModuleProgress,
          source: { kind: 'supabase' },
        }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return { progress: null, source: { kind: 'mock' } }
}

export async function getCourseProgress(
  profileId: string,
  courseId: string,
): Promise<{ progress: CourseProgress | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await (supabase as any).rpc(
        'course_progress_pct',
        { profile_id: profileId, course_id: courseId },
      )
      if (!error) {
        return {
          progress: {
            profile_id: profileId,
            course_id: courseId,
            completed_count: 0,
            total_count: 0,
            progress_pct: Number(data),
          } as CourseProgress,
          source: { kind: 'supabase' },
        }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return { progress: null, source: { kind: 'mock' } }
}

// --- Programmes (admin CRUD) --------------------------------------------------

export async function createProgramme(
  input: Omit<Database['public']['Tables']['programmes']['Insert'], 'id'>,
): Promise<{ programme: Programme | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('programmes')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { programme: data as Programme, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { programme: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        programme: null,
        error: err instanceof Error ? err.message : 'Failed to create programme.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { programme: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function updateProgramme(
  programmeId: string,
  input: Database['public']['Tables']['programmes']['Update'],
): Promise<{ programme: Programme | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('programmes')
        .update(input as never)
        .eq('id', programmeId)
        .select()
        .single()

      if (!error && data) {
        return { programme: data as Programme, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { programme: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        programme: null,
        error: err instanceof Error ? err.message : 'Failed to update programme.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { programme: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deleteProgramme(
  programmeId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('programmes').delete().eq('id', programmeId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete programme.', source: { kind: 'supabase' } }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// --- Courses (admin CRUD) -----------------------------------------------------

export async function createCourse(
  input: Omit<Database['public']['Tables']['courses']['Insert'], 'id'>,
): Promise<{ course: Course | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('courses')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { course: data as Course, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { course: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        course: null,
        error: err instanceof Error ? err.message : 'Failed to create course.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { course: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function updateCourse(
  courseId: string,
  input: Database['public']['Tables']['courses']['Update'],
): Promise<{ course: Course | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('courses')
        .update(input as never)
        .eq('id', courseId)
        .select()
        .single()

      if (!error && data) {
        return { course: data as Course, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { course: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        course: null,
        error: err instanceof Error ? err.message : 'Failed to update course.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { course: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deleteCourse(
  courseId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('courses').delete().eq('id', courseId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete course.', source: { kind: 'supabase' } }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// --- Modules (admin CRUD) -----------------------------------------------------

export async function createModule(
  input: Omit<Database['public']['Tables']['modules']['Insert'], 'id'>,
): Promise<{ module: Module | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('modules')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { module: data as Module, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { module: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        module: null,
        error: err instanceof Error ? err.message : 'Failed to create module.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { module: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function updateModule(
  moduleId: string,
  input: Database['public']['Tables']['modules']['Update'],
): Promise<{ module: Module | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('modules')
        .update(input as never)
        .eq('id', moduleId)
        .select()
        .single()

      if (!error && data) {
        return { module: data as Module, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { module: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        module: null,
        error: err instanceof Error ? err.message : 'Failed to update module.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { module: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deleteModule(
  moduleId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('modules').delete().eq('id', moduleId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete module.', source: { kind: 'supabase' } }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// --- Lessons (admin CRUD) -----------------------------------------------------

export async function createLesson(
  input: Omit<Database['public']['Tables']['lessons']['Insert'], 'id'>,
): Promise<{ lesson: Lesson | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('lessons')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { lesson: data as Lesson, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { lesson: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        lesson: null,
        error: err instanceof Error ? err.message : 'Failed to create lesson.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { lesson: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function updateLesson(
  lessonId: string,
  input: Database['public']['Tables']['lessons']['Update'],
): Promise<{ lesson: Lesson | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('lessons')
        .update(input as never)
        .eq('id', lessonId)
        .select()
        .single()

      if (!error && data) {
        return { lesson: data as Lesson, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { lesson: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        lesson: null,
        error: err instanceof Error ? err.message : 'Failed to update lesson.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { lesson: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deleteLesson(
  lessonId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('lessons').delete().eq('id', lessonId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete lesson.', source: { kind: 'supabase' } }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// --- Lesson resources (admin CRUD) --------------------------------------------

export async function createLessonResource(
  input: Omit<Database['public']['Tables']['lesson_resources']['Insert'], 'id'>,
): Promise<{ resource: LessonResource | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('lesson_resources')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { resource: data as LessonResource, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { resource: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        resource: null,
        error: err instanceof Error ? err.message : 'Failed to create lesson resource.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { resource: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function updateLessonResource(
  resourceId: string,
  input: Database['public']['Tables']['lesson_resources']['Update'],
): Promise<{ resource: LessonResource | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('lesson_resources')
        .update(input as never)
        .eq('id', resourceId)
        .select()
        .single()

      if (!error && data) {
        return { resource: data as LessonResource, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { resource: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        resource: null,
        error: err instanceof Error ? err.message : 'Failed to update lesson resource.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { resource: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deleteLessonResource(
  resourceId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('lesson_resources').delete().eq('id', resourceId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete lesson resource.', source: { kind: 'supabase' } }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// --- Announcements -------------------------------------------------------------

export type Announcement = Database['public']['Tables']['announcements']['Row']

export async function getAnnouncements(): Promise<{ announcements: Announcement[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false })

      if (!error && data) {
        return { announcements: data as Announcement[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return { announcements: [], source: { kind: 'mock' } }
}

export async function createAnnouncement(
  input: Omit<Database['public']['Tables']['announcements']['Insert'], 'id'>,
): Promise<{ announcement: Announcement | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { announcement: data as Announcement, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { announcement: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        announcement: null,
        error: err instanceof Error ? err.message : 'Failed to create announcement.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { announcement: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function updateAnnouncement(
  announcementId: string,
  input: Database['public']['Tables']['announcements']['Update'],
): Promise<{ announcement: Announcement | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .update(input as never)
        .eq('id', announcementId)
        .select()
        .single()

      if (!error && data) {
        return { announcement: data as Announcement, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { announcement: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        announcement: null,
        error: err instanceof Error ? err.message : 'Failed to update announcement.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { announcement: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deleteAnnouncement(
  announcementId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('announcements').delete().eq('id', announcementId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete announcement.', source: { kind: 'supabase' } }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// --- Audit logs ----------------------------------------------------------------

export type AuditLog = Database['public']['Tables']['audit_logs']['Row']

export async function getAuditLogs(): Promise<{ logs: AuditLog[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data) {
        return { logs: data as AuditLog[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to empty mock.
    }
  }

  return { logs: [], source: { kind: 'mock' } }
}

export async function createAuditLog(
  input: Omit<Database['public']['Tables']['audit_logs']['Insert'], 'id'>,
): Promise<{ log: AuditLog | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { log: data as AuditLog, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { log: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        log: null,
        error: err instanceof Error ? err.message : 'Failed to create audit log.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { log: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// --- Video playback ----------------------------------------------------------

export async function getVideoPlaybackProgress(
  profileId: string,
  lessonId: string,
): Promise<{ progress: VideoPlaybackProgress | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('video_playback_progress')
        .select('*')
        .eq('profile_id', profileId)
        .eq('lesson_id', lessonId)
        .single()

      if (!error && data) {
        return { progress: data as VideoPlaybackProgress, source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  const progress =
    MOCK_VIDEO_PLAYBACK.find(
      (p) => p.profile_id === profileId && p.lesson_id === lessonId,
    ) ?? null
  return { progress: progress as VideoPlaybackProgress | null, source: { kind: 'mock' } }
}

export async function recordVideoPlayback(
  profileId: string,
  lessonId: string,
  watchSeconds: number,
): Promise<{ progress: VideoPlaybackProgress | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data: complete, error: rpcError } = await (supabase as any).rpc(
        'video_playback_is_complete',
        { p_profile_id: profileId, p_lesson_id: lessonId },
      )
      if (rpcError) throw rpcError
      const alreadyComplete = Boolean(complete)

      const { data, error } = await supabase
        .from('video_playback_progress')
        .upsert(
          {
            profile_id: profileId,
            lesson_id: lessonId,
            watch_seconds: Math.max(0, watchSeconds),
            duration_seconds: 0,
            completed: alreadyComplete,
            last_watched_at: new Date().toISOString(),
          } as never,
          { onConflict: 'profile_id, lesson_id' },
        )
        .select()
        .single()

      if (!error && data) {
        return { progress: data as VideoPlaybackProgress, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { progress: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        progress: null,
        error: err instanceof Error ? err.message : 'Failed to record video playback.',
        source: { kind: 'supabase' },
      }
    }
  }

  // Mock: record progress in preview mode.
  const existing = MOCK_VIDEO_PLAYBACK.find(
    (p) => p.profile_id === profileId && p.lesson_id === lessonId,
  )
  const next = {
    id: existing?.id ?? 'vpp-' + Date.now(),
    profile_id: profileId,
    lesson_id: lessonId,
    watch_seconds: Math.max(0, watchSeconds),
    duration_seconds: existing?.duration_seconds ?? 0,
    completed: existing?.completed ?? false,
    last_watched_at: new Date().toISOString(),
  }
  return { progress: next as VideoPlaybackProgress, error: null, source: { kind: 'mock' } }
}

export async function isVideoLessonComplete(
  profileId: string,
  lessonId: string,
): Promise<{ completed: boolean; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data: completed, error } = await (supabase as any).rpc(
        'video_playback_is_complete',
        { p_profile_id: profileId, p_lesson_id: lessonId },
      )
      if (!error) {
        return { completed: Boolean(completed), source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  const completed = MOCK_VIDEO_PLAYBACK.some(
    (p) => p.profile_id === profileId && p.lesson_id === lessonId && p.completed,
  )
  return { completed, source: { kind: 'mock' } }
}

// --- Assessments -------------------------------------------------------------

export async function getAssessments(): Promise<{ assessments: Assessment[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessments')
        .select('*')
        .order('position', { ascending: true })

      if (!error && data) {
        return { assessments: data as Assessment[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return {
    assessments: MOCK_ASSESSMENTS as Assessment[],
    source: { kind: 'mock' },
  }
}

// Fetch ALL assessments for admin management. Surfaces database errors.
export async function getAdminAssessments(): Promise<{
  assessments: Assessment[]
  source: DataSource
  error?: string | null
}> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessments')
        .select('*')
        .order('position', { ascending: true })

      if (!error && data) {
        return { assessments: data as Assessment[], source: { kind: 'supabase' } }
      }
      if (error) return { assessments: [], error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        assessments: [],
        error: err instanceof Error ? err.message : 'Failed to load assessments.',
        source: { kind: 'supabase' },
      }
    }
  }
  return {
    assessments: [],
    error: 'Supabase not configured.',
    source: { kind: 'supabase' },
  }
}

export async function createAssessment(
  input: Omit<Database['public']['Tables']['assessments']['Insert'], 'id'>,
): Promise<{ assessment: Assessment | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessments')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { assessment: data as Assessment, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { assessment: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        assessment: null,
        error: err instanceof Error ? err.message : 'Failed to create assessment.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { assessment: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function updateAssessment(
  assessmentId: string,
  input: Database['public']['Tables']['assessments']['Update'],
): Promise<{ assessment: Assessment | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessments')
        .update(input as never)
        .eq('id', assessmentId)
        .select()
        .single()

      if (!error && data) {
        return { assessment: data as Assessment, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { assessment: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        assessment: null,
        error: err instanceof Error ? err.message : 'Failed to update assessment.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { assessment: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deleteAssessment(
  assessmentId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('assessments').delete().eq('id', assessmentId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete assessment.', source: { kind: 'supabase' } }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function getAssessmentScenarios(
  assessmentId: string,
): Promise<{ scenarios: AssessmentScenario[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      // Learners never receive answer_key: select only the safe columns.
      const { data, error } = await supabase
        .from('assessment_scenarios')
        .select(
          'id, assessment_id, title, prompt, scenario_type, points, position, created_at, updated_at',
        )
        .eq('assessment_id', assessmentId)
        .order('position', { ascending: true })

      if (!error && data) {
        return { scenarios: data as AssessmentScenario[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  // Mock: strip answer_key from learner-facing results.
  const scenarios = MOCK_ASSESSMENT_SCENARIOS.filter(
    (s) => s.assessment_id === assessmentId,
  ).map(({ answer_key, ...rest }) => rest)
  return {
    scenarios: scenarios as AssessmentScenario[],
    source: { kind: 'mock' },
  }
}

// Fetch ALL scenarios for an assessment for admin management (includes answer_key).
// Surfaces database errors instead of swallowing them.
export async function getAdminAssessmentScenarios(
  assessmentId: string,
): Promise<{
  scenarios: AssessmentScenario[]
  source: DataSource
  error?: string | null
}> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessment_scenarios')
        .select('*')
        .eq('assessment_id', assessmentId)
        .order('position', { ascending: true })

      if (!error && data) {
        return { scenarios: data as AssessmentScenario[], source: { kind: 'supabase' } }
      }
      if (error) return { scenarios: [], error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        scenarios: [],
        error: err instanceof Error ? err.message : 'Failed to load scenarios.',
        source: { kind: 'supabase' },
      }
    }
  }
  return {
    scenarios: [],
    error: 'Supabase not configured.',
    source: { kind: 'supabase' },
  }
}

export async function createAssessmentScenario(
  input: Omit<Database['public']['Tables']['assessment_scenarios']['Insert'], 'id'>,
): Promise<{
  scenario: AssessmentScenario | null
  error: string | null
  source: DataSource
}> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessment_scenarios')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { scenario: data as AssessmentScenario, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { scenario: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        scenario: null,
        error: err instanceof Error ? err.message : 'Failed to create scenario.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { scenario: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function updateAssessmentScenario(
  scenarioId: string,
  input: Database['public']['Tables']['assessment_scenarios']['Update'],
): Promise<{
  scenario: AssessmentScenario | null
  error: string | null
  source: DataSource
}> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessment_scenarios')
        .update(input as never)
        .eq('id', scenarioId)
        .select()
        .single()

      if (!error && data) {
        return { scenario: data as AssessmentScenario, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { scenario: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        scenario: null,
        error: err instanceof Error ? err.message : 'Failed to update scenario.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { scenario: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deleteAssessmentScenario(
  scenarioId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase
        .from('assessment_scenarios')
        .delete()
        .eq('id', scenarioId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        error: err instanceof Error ? err.message : 'Failed to delete scenario.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function getAssessmentAttempt(
  profileId: string,
  assessmentId: string,
): Promise<{ attempt: AssessmentAttempt | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessment_attempts')
        .select('*')
        .eq('profile_id', profileId)
        .eq('assessment_id', assessmentId)
        .order('attempt_number', { ascending: true })
        .limit(1)
        .single()

      if (!error && data) {
        return { attempt: data as AssessmentAttempt, source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  const attempt =
    (MOCK_ASSESSMENT_ATTEMPTS as AssessmentAttempt[]).find(
      (a) => a.profile_id === profileId && a.assessment_id === assessmentId,
    ) ?? null
  return { attempt: attempt as AssessmentAttempt | null, source: { kind: 'mock' } }
}

export async function startAssessmentAttempt(
  profileId: string,
  assessmentId: string,
): Promise<{ attempt: AssessmentAttempt | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      // Determine the next attempt number.
      const { data: attempts } = await supabase
        .from('assessment_attempts')
        .select('attempt_number')
        .eq('profile_id', profileId)
        .eq('assessment_id', assessmentId)

      const arr = (attempts ?? []) as any[]

      const nextNumber =
        arr.length > 0 ? Math.max(...arr.map((a) => a.attempt_number)) + 1 : 1

      const { data, error } = await supabase
        .from('assessment_attempts')
        .insert(
          {
            profile_id: profileId,
            assessment_id: assessmentId,
            attempt_number: nextNumber,
          } as never,
        )
        .select()
        .single()

      if (!error && data) {
        return { attempt: data as AssessmentAttempt, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { attempt: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        attempt: null,
        error: err instanceof Error ? err.message : 'Failed to start attempt.',
        source: { kind: 'supabase' },
      }
    }
  }

  // Mock: create a fresh attempt.
  const existing = (MOCK_ASSESSMENT_ATTEMPTS as AssessmentAttempt[]).filter(
    (a) => a.profile_id === profileId && a.assessment_id === assessmentId,
  )
  const nextNumber = existing.length + 1
  const attempt: AssessmentAttempt = {
    id: 'asm-att-' + Date.now(),
    profile_id: profileId,
    assessment_id: assessmentId,
    attempt_number: nextNumber,
    started_at: new Date().toISOString(),
    completed_at: null,
    score_pct: null,
    passed: false,
  }
  return { attempt, error: null, source: { kind: 'mock' } }
}

export async function recordAssessmentAnswer(
  attemptId: string,
  scenarioId: string,
  answer: string,
): Promise<{ answer: AssessmentAnswer | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessment_answers')
        .upsert(
          {
            attempt_id: attemptId,
            scenario_id: scenarioId,
            answer,
          } as never,
          { onConflict: 'attempt_id, scenario_id' },
        )
        .select()
        .single()

      if (!error && data) {
        return { answer: data as AssessmentAnswer, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { answer: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        answer: null,
        error: err instanceof Error ? err.message : 'Failed to record answer.',
        source: { kind: 'supabase' },
      }
    }
  }

  const ans: AssessmentAnswer = {
    id: 'asm-ans-' + Date.now(),
    attempt_id: attemptId,
    scenario_id: scenarioId,
    answer,
    scored: false,
    points_earned: 0,
  }
  return { answer: ans, error: null, source: { kind: 'mock' } }
}

export async function submitAssessment(
  attemptId: string,
): Promise<{
  attempt: AssessmentAttempt | null
  passed: boolean | null
  scorePct: number | null
  error: string | null
  source: DataSource
}> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await (supabase as any).rpc('submit_assessment', {
        p_attempt_id: attemptId,
      })
      if (!error && data) {
        return {
          attempt: null,
          passed: Boolean(data.passed),
          scorePct: Number(data.score_pct),
          error: null,
          source: { kind: 'supabase' },
        }
      }
      if (error) return { attempt: null, passed: null, scorePct: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        attempt: null,
        passed: null,
        scorePct: null,
        error: err instanceof Error ? err.message : 'Failed to submit assessment.',
        source: { kind: 'supabase' },
      }
    }
  }

  // Mock: mark as not passed by default in preview mode.
  return {
    attempt: null,
    passed: false,
    scorePct: null,
    error: null,
    source: { kind: 'mock' },
  }
}

export async function isAssessmentPassed(
  profileId: string,
  assessmentId: string,
): Promise<{ passed: boolean; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data: passed, error } = await (supabase as any).rpc('is_assessment_passed', {
        p_profile_id: profileId,
        p_assessment_id: assessmentId,
      })
      if (!error) {
        return { passed: Boolean(passed), source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  const passed = (MOCK_ASSESSMENT_ATTEMPTS as AssessmentAttempt[]).some(
    (a) => a.profile_id === profileId && a.assessment_id === assessmentId && a.passed,
  )
  return { passed, source: { kind: 'mock' } }
}

// --- Enrolments (admin CRUD) -------------------------------------------------

export type Enrolment = Database['public']['Tables']['enrolments']['Row']

export async function getAdminEnrolments(): Promise<{
  enrolments: Enrolment[]
  source: DataSource
  error?: string | null
}> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('enrolments')
        .select('*')
        .order('enrolled_at', { ascending: false })

      if (!error && data) {
        return { enrolments: data as Enrolment[], source: { kind: 'supabase' } }
      }
      if (error) return { enrolments: [], error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        enrolments: [],
        error: err instanceof Error ? err.message : 'Failed to load enrolments.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { enrolments: [], error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function createEnrolment(
  input: Omit<Database['public']['Tables']['enrolments']['Insert'], 'id'>,
): Promise<{ enrolment: Enrolment | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('enrolments')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { enrolment: data as Enrolment, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { enrolment: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        enrolment: null,
        error: err instanceof Error ? err.message : 'Failed to create enrolment.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { enrolment: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function updateEnrolment(
  enrolmentId: string,
  input: Database['public']['Tables']['enrolments']['Update'],
): Promise<{ enrolment: Enrolment | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('enrolments')
        .update(input as never)
        .eq('id', enrolmentId)
        .select()
        .single()

      if (!error && data) {
        return { enrolment: data as Enrolment, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { enrolment: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        enrolment: null,
        error: err instanceof Error ? err.message : 'Failed to update enrolment.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { enrolment: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deleteEnrolment(
  enrolmentId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('enrolments').delete().eq('id', enrolmentId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete enrolment.', source: { kind: 'supabase' } }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// --- Submissions (admin CRUD, backed by assessment_attempts) -----------------

export type Submission = Database['public']['Tables']['assessment_attempts']['Row']

export async function getAdminSubmissions(): Promise<{
  submissions: Submission[]
  source: DataSource
  error?: string | null
}> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessment_attempts')
        .select('*')
        .order('started_at', { ascending: false })

      if (!error && data) {
        return { submissions: data as Submission[], source: { kind: 'supabase' } }
      }
      if (error) return { submissions: [], error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        submissions: [],
        error: err instanceof Error ? err.message : 'Failed to load submissions.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { submissions: [], error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function createSubmission(
  input: Omit<Database['public']['Tables']['assessment_attempts']['Insert'], 'id'>,
): Promise<{ submission: Submission | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessment_attempts')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { submission: data as Submission, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { submission: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        submission: null,
        error: err instanceof Error ? err.message : 'Failed to create submission.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { submission: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function updateSubmission(
  submissionId: string,
  input: Database['public']['Tables']['assessment_attempts']['Update'],
): Promise<{ submission: Submission | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessment_attempts')
        .update(input as never)
        .eq('id', submissionId)
        .select()
        .single()

      if (!error && data) {
        return { submission: data as Submission, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { submission: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        submission: null,
        error: err instanceof Error ? err.message : 'Failed to update submission.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { submission: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deleteSubmission(
  submissionId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('assessment_attempts').delete().eq('id', submissionId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete submission.', source: { kind: 'supabase' } }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// --- Grading, rubrics, reassessment, portfolio -------------------------------

export async function getRubrics(): Promise<{ rubrics: Rubric[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('rubrics')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (!error && data) {
        return { rubrics: data as Rubric[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return { rubrics: MOCK_RUBRICS as Rubric[], source: { kind: 'mock' } }
}

export async function getRubricCriteria(
  rubricId: string,
): Promise<{ criteria: RubricCriterion[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('rubric_criteria')
        .select('*')
        .eq('rubric_id', rubricId)
        .order('position', { ascending: true })

      if (!error && data) {
        return { criteria: data as RubricCriterion[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return {
    criteria: (MOCK_RUBRIC_CRITERIA as RubricCriterion[]).filter((c) => c.rubric_id === rubricId),
    source: { kind: 'mock' },
  }
}

// --- Rubrics (admin CRUD) -----------------------------------------------------

export async function getAdminRubrics(): Promise<{
  rubrics: Rubric[]
  source: DataSource
  error?: string | null
}> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('rubrics')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data) {
        return { rubrics: data as Rubric[], source: { kind: 'supabase' } }
      }
      if (error) return { rubrics: [], error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        rubrics: [],
        error: err instanceof Error ? err.message : 'Failed to load rubrics.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { rubrics: [], error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function createRubric(
  input: Omit<Database['public']['Tables']['rubrics']['Insert'], 'id'>,
): Promise<{ rubric: Rubric | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('rubrics')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { rubric: data as Rubric, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { rubric: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        rubric: null,
        error: err instanceof Error ? err.message : 'Failed to create rubric.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { rubric: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function updateRubric(
  rubricId: string,
  input: Database['public']['Tables']['rubrics']['Update'],
): Promise<{ rubric: Rubric | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('rubrics')
        .update(input as never)
        .eq('id', rubricId)
        .select()
        .single()

      if (!error && data) {
        return { rubric: data as Rubric, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { rubric: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        rubric: null,
        error: err instanceof Error ? err.message : 'Failed to update rubric.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { rubric: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deleteRubric(
  rubricId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('rubrics').delete().eq('id', rubricId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete rubric.', source: { kind: 'supabase' } }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function createRubricCriterion(
  input: Omit<Database['public']['Tables']['rubric_criteria']['Insert'], 'id'>,
): Promise<{
  criterion: RubricCriterion | null
  error: string | null
  source: DataSource
}> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('rubric_criteria')
        .insert(input as never)
        .select()
        .single()

      if (!error && data) {
        return { criterion: data as RubricCriterion, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { criterion: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        criterion: null,
        error: err instanceof Error ? err.message : 'Failed to create rubric criterion.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { criterion: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function updateRubricCriterion(
  criterionId: string,
  input: Database['public']['Tables']['rubric_criteria']['Update'],
): Promise<{
  criterion: RubricCriterion | null
  error: string | null
  source: DataSource
}> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('rubric_criteria')
        .update(input as never)
        .eq('id', criterionId)
        .select()
        .single()

      if (!error && data) {
        return { criterion: data as RubricCriterion, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { criterion: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        criterion: null,
        error: err instanceof Error ? err.message : 'Failed to update rubric criterion.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { criterion: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deleteRubricCriterion(
  criterionId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase
        .from('rubric_criteria')
        .delete()
        .eq('id', criterionId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        error: err instanceof Error ? err.message : 'Failed to delete rubric criterion.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function getGrades(): Promise<{ grades: AssessmentGrade[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('assessment_grades')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data) {
        return { grades: data as AssessmentGrade[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return { grades: MOCK_ASSESSMENT_GRADES as AssessmentGrade[], source: { kind: 'mock' } }
}

export async function publishGrade(
  attemptId: string,
  rubricId: string,
  score: number,
  feedback: string,
): Promise<{ grade: any; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await (supabase as any).rpc('publish_grade', {
        p_attempt_id: attemptId,
        p_rubric_id: rubricId,
        p_score: score,
        p_feedback: feedback,
      })
      if (!error) {
        return { grade: data, error: null, source: { kind: 'supabase' } }
      }
      return { grade: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        grade: null,
        error: err instanceof Error ? err.message : 'Failed to publish grade.',
        source: { kind: 'supabase' },
      }
    }
  }

  const grade = {
    id: 'grade-' + Date.now(),
    attempt_id: attemptId,
    rubric_id: rubricId,
    score,
    feedback,
    status: 'published',
  }
  return { grade, error: null, source: { kind: 'mock' } }
}

export async function requestReassessment(
  attemptId: string,
  reason: string,
): Promise<{ request: any; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await (supabase as any).rpc('request_reassessment', {
        p_attempt_id: attemptId,
        p_reason: reason,
      })
      if (!error) {
        return { request: data, error: null, source: { kind: 'supabase' } }
      }
      return { request: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        request: null,
        error: err instanceof Error ? err.message : 'Failed to request reassessment.',
        source: { kind: 'supabase' },
      }
    }
  }

  const request = {
    id: 'req-' + Date.now(),
    attempt_id: attemptId,
    reason,
    status: 'pending',
  }
  return { request, error: null, source: { kind: 'mock' } }
}

export async function isReassessmentAllowed(
  profileId: string,
  attemptId: string,
): Promise<{ allowed: boolean; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data: allowed, error } = await (supabase as any).rpc('is_reassessment_allowed', {
        p_profile_id: profileId,
        p_attempt_id: attemptId,
      })
      if (!error) {
        return { allowed: Boolean(allowed), source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  const attempt = (MOCK_ASSESSMENT_ATTEMPTS as AssessmentAttempt[]).find(
    (a) => a.id === attemptId && a.profile_id === profileId,
  )
  const allowed = Boolean(attempt && !attempt.passed)
  return { allowed, source: { kind: 'mock' } }
}

export async function getPortfolioItems(
  profileId: string,
): Promise<{ items: PortfolioItem[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('portfolio_items')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false })

      if (!error && data) {
        return { items: data as PortfolioItem[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return {
    items: (MOCK_PORTFOLIO_ITEMS as PortfolioItem[]).filter((i) => i.profile_id === profileId),
    source: { kind: 'mock' },
  }
}

export async function addPortfolioItem(
  profileId: string,
  item: Omit<PortfolioItem, 'id' | 'created_at' | 'updated_at' | 'profile_id'>,
): Promise<{ item: PortfolioItem | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('portfolio_items')
        .insert({ profile_id: profileId, ...item } as never)
        .select()
        .single()

      if (!error && data) {
        return { item: data as PortfolioItem, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { item: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        item: null,
        error: err instanceof Error ? err.message : 'Failed to add portfolio item.',
        source: { kind: 'supabase' },
      }
    }
  }

  const newItem: PortfolioItem = {
    id: 'port-' + Date.now(),
    profile_id: profileId,
    ...item,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  return { item: newItem, error: null, source: { kind: 'mock' } }
}

export async function updatePortfolioItem(
  itemId: string,
  input: Database['public']['Tables']['portfolio_items']['Update'],
): Promise<{ item: PortfolioItem | null; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('portfolio_items')
        .update(input as never)
        .eq('id', itemId)
        .select()
        .single()

      if (!error && data) {
        return { item: data as PortfolioItem, error: null, source: { kind: 'supabase' } }
      }
      if (error) return { item: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        item: null,
        error: err instanceof Error ? err.message : 'Failed to update portfolio item.',
        source: { kind: 'supabase' },
      }
    }
  }
  return { item: null, error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

export async function deletePortfolioItem(
  itemId: string,
): Promise<{ error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { error } = await supabase.from('portfolio_items').delete().eq('id', itemId)
      if (!error) return { error: null, source: { kind: 'supabase' } }
      return { error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Failed to delete portfolio item.', source: { kind: 'supabase' } }
    }
  }
  return { error: 'Supabase not configured.', source: { kind: 'supabase' } }
}

// --- Final projects ---------------------------------------------------------

export async function getFinalProjects(
  profileId?: string,
): Promise<{ projects: FinalProject[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      let query = supabase.from('final_projects').select('*').order('created_at', { ascending: false })
      if (profileId) {
        query = query.eq('profile_id', profileId)
      }
      const { data, error } = await query

      if (!error && data) {
        return { projects: data as FinalProject[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  const all = MOCK_FINAL_PROJECTS as FinalProject[]
  return {
    projects: profileId
      ? all.filter((p) => p.profile_id === profileId)
      : all,
    source: { kind: 'mock' },
  }
}

export async function submitFinalProject(
  projectId: string,
): Promise<{ project: any; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await (supabase as any).rpc('submit_final_project', {
        p_project_id: projectId,
      })
      if (!error) {
        return { project: data, error: null, source: { kind: 'supabase' } }
      }
      return { project: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        project: null,
        error: err instanceof Error ? err.message : 'Failed to submit final project.',
        source: { kind: 'supabase' },
      }
    }
  }

  const project = {
    id: projectId,
    status: 'submitted',
    submitted_at: new Date().toISOString(),
  }
  return { project, error: null, source: { kind: 'mock' } }
}

export async function assignReviewer(
  projectId: string,
  reviewerId: string,
): Promise<{ project: any; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await (supabase as any).rpc('assign_reviewer', {
        p_project_id: projectId,
        p_reviewer_id: reviewerId,
      })
      if (!error) {
        return { project: data, error: null, source: { kind: 'supabase' } }
      }
      return { project: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        project: null,
        error: err instanceof Error ? err.message : 'Failed to assign reviewer.',
        source: { kind: 'supabase' },
      }
    }
  }

  const project = {
    id: projectId,
    assessor_id: reviewerId,
  }
  return { project, error: null, source: { kind: 'mock' } }
}

export async function getFinalProjectReviews(
  projectId: string,
): Promise<{ reviews: FinalProjectReview[]; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await supabase
        .from('final_project_reviews')
        .select('*')
        .eq('project_id', projectId)
        .order('submitted_at', { ascending: true })

      if (!error && data) {
        return { reviews: data as FinalProjectReview[], source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  return {
    reviews: (MOCK_FINAL_PROJECT_REVIEWS as FinalProjectReview[]).filter(
      (r) => r.project_id === projectId,
    ),
    source: { kind: 'mock' },
  }
}

export async function recordProjectReview(
  projectId: string,
  criteriaScores: Record<string, number>,
  overallScore: number,
  comments: string,
): Promise<{ review: any; error: string | null; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data, error } = await (supabase as any).rpc('record_project_review', {
        p_project_id: projectId,
        p_criteria_scores: criteriaScores,
        p_overall_score: overallScore,
        p_comments: comments,
      })
      if (!error) {
        return { review: data, error: null, source: { kind: 'supabase' } }
      }
      return { review: null, error: error.message, source: { kind: 'supabase' } }
    } catch (err: unknown) {
      return {
        review: null,
        error: err instanceof Error ? err.message : 'Failed to record project review.',
        source: { kind: 'supabase' },
      }
    }
  }

  const review = {
    id: 'fpr-' + Date.now(),
    project_id: projectId,
    review_type: 'summative',
    criteria_scores: criteriaScores,
    overall_score: overallScore,
    comments,
    submitted_at: new Date().toISOString(),
  }
  return { review, error: null, source: { kind: 'mock' } }
}

export async function isFinalProjectSubmitted(
  profileId: string,
): Promise<{ submitted: boolean; source: DataSource }> {
  if (isSupabaseReady && supabase) {
    try {
      const { data: submitted, error } = await (supabase as any).rpc(
        'is_final_project_submitted',
        { p_profile_id: profileId },
      )
      if (!error) {
        return { submitted: Boolean(submitted), source: { kind: 'supabase' } }
      }
    } catch {
      // Fall through to mock.
    }
  }

  const submitted = (MOCK_FINAL_PROJECTS as FinalProject[]).some(
    (p) => p.profile_id === profileId && ['submitted', 'graded'].includes(p.status),
  )
  return { submitted, source: { kind: 'mock' } }
}
