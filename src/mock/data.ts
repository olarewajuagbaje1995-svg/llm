// MOCK DATA — Phase 1 preview only. No backend is connected.
// All data here is clearly labelled mock and must not be treated as real records.
export const MOCK_NOTICE =
  'Preview mode — data is mock. No Supabase backend is connected yet.'

export const MOCK_PROGRAMMES = [
  {
    id: 'prog-1',
    title: 'Data Protection & Privacy',
    slug: 'data-protection-privacy',
    description:
      'Practical grounding in the Nigerian NDPA and UK GDPR for professionals handling personal data.',
    category: 'Privacy & Data Protection',
    level: 'Foundation',
    duration: '8 weeks',
    instructor: 'IDPPAG Faculty',
    price: 150000,
    currency: 'NGN',
    status: 'published' as const,
    thumbnail: null,
  },
  {
    id: 'prog-2',
    title: 'AI Governance',
    slug: 'ai-governance',
    description:
      'Responsible AI, governance, ethics, risk and assurance for technology leaders.',
    category: 'AI Governance',
    level: 'Foundation',
    duration: '10 weeks',
    instructor: 'IDPPAG Faculty',
    price: 175000,
    currency: 'NGN',
    status: 'published' as const,
    thumbnail: null,
  },
  {
    id: 'prog-3',
    title: 'Cybersecurity & GRC',
    slug: 'cybersecurity-grc',
    description:
      'Cybersecurity governance, information security, risk and compliance.',
    category: 'Cybersecurity',
    level: 'Foundation',
    duration: '8 weeks',
    instructor: 'IDPPAG Faculty',
    price: 160000,
    currency: 'NGN',
    status: 'published' as const,
    thumbnail: null,
  },
]

export const MOCK_STUDENT_DASHBOARD = {
  name: 'Adaeze Nwosu',
  studentId: 'IDP-2024-00123',
  programme: 'Data Protection & Privacy',
  cohort: 'Cohort 4 — January 2025',
  progress: 62,
  nextTask: 'Complete Module 3: Lawful basis for processing',
  dueIn: '2 days',
  completedLessons: 18,
  totalLessons: 29,
  announcements: [
    {
      id: 'ann-1',
      title: 'Welcome to Cohort 4',
      body: 'Your 30-day challenge begins on Monday. Please review the Day 1 activity.',
      date: '2025-01-06',
    },
    {
      id: 'ann-2',
      title: 'New resource: NDPA quick reference',
      body: 'A one-page NDPA summary is now available in the Resources section.',
      date: '2025-01-08',
    },
  ],
}

// --- Mock challenge data (Phase 7 preview only) ------------------------------

export const MOCK_CHALLENGES = [
  {
    id: 'chal-1',
    programme_id: 'prog-1',
    cohort_id: null,
    title: '30-Day NDPA Foundations Challenge',
    description:
      'A month of daily privacy activities to build practical NDPA compliance habits.',
    duration_days: 30,
    status: 'active' as const,
    starts_at: '2025-01-06T00:00:00Z',
    ends_at: '2025-02-04T23:59:59Z',
    created_at: '2024-12-01T00:00:00Z',
    updated_at: '2024-12-01T00:00:00Z',
  },
  {
    id: 'chal-2',
    programme_id: 'prog-2',
    cohort_id: null,
    title: 'AI Governance 30-Day Sprint',
    description:
      'Daily prompts on responsible AI governance, risk assessment and assurance.',
    duration_days: 30,
    status: 'draft' as const,
    starts_at: null,
    ends_at: null,
    created_at: '2024-12-10T00:00:00Z',
    updated_at: '2024-12-10T00:00:00Z',
  },
]

export const MOCK_CHALLENGE_TASKS = [
  {
    id: 'task-1',
    challenge_id: 'chal-1',
    day_number: 1,
    title: 'Read the NDPA principles',
    prompt: 'Read Section 2 of the Nigeria Data Protection Act and note the six lawful bases.',
    task_type: 'read' as const,
    due_offset_hours: 24,
    created_at: '2025-01-06T00:00:00Z',
  },
  {
    id: 'task-2',
    challenge_id: 'chal-1',
    day_number: 2,
    title: 'Watch: Lawful basis explained',
    prompt: 'Watch the 8-minute explainer on consent vs legitimate interest.',
    task_type: 'watch' as const,
    due_offset_hours: 24,
    created_at: '2025-01-07T00:00:00Z',
  },
  {
    id: 'task-3',
    challenge_id: 'chal-1',
    day_number: 3,
    title: 'Reflect: Data mapping',
    prompt: 'List the personal data your team collects and where it is stored.',
    task_type: 'reflect' as const,
    due_offset_hours: 24,
    created_at: '2025-01-08T00:00:00Z',
  },
  {
    id: 'task-4',
    challenge_id: 'chal-1',
    day_number: 4,
    title: 'Submit: Privacy notice review',
    prompt: 'Submit your organisation\'s current privacy notice for review.',
    task_type: 'submit' as const,
    due_offset_hours: 48,
    created_at: '2025-01-09T00:00:00Z',
  },
  {
    id: 'task-5',
    challenge_id: 'chal-1',
    day_number: 5,
    title: 'Quiz: Knowledge check',
    prompt: 'Complete the 5-question quiz on NDPA scope and applicability.',
    task_type: 'quiz' as const,
    due_offset_hours: 24,
    created_at: '2025-01-10T00:00:00Z',
  },
]

export const MOCK_LEARNER_CHALLENGE_PROGRESS = [
  {
    id: 'prog-1',
    enrolment_id: 'enr-1',
    challenge_id: 'chal-1',
    task_id: 'task-1',
    status: 'completed' as const,
    checked_in_at: '2025-01-06T08:00:00Z',
    evidence_url: null,
    notes: 'Completed the reading.',
    created_at: '2025-01-06T08:00:00Z',
    updated_at: '2025-01-06T08:00:00Z',
  },
  {
    id: 'prog-2',
    enrolment_id: 'enr-1',
    challenge_id: 'chal-1',
    task_id: 'task-2',
    status: 'in_progress' as const,
    checked_in_at: null,
    evidence_url: null,
    notes: null,
    created_at: '2025-01-07T00:00:00Z',
    updated_at: '2025-01-07T00:00:00Z',
  },
]

export const MOCK_ADMIN_NAV = [
  {
    group: 'Institutional',
    items: [
      { label: 'Dashboard', href: '/admin', icon: 'LayoutDashboard' },
      { label: 'Settings', href: '/admin/settings', icon: 'Settings' },
      { label: 'Audit Logs', href: '/admin/audit', icon: 'FileText' },
    ],
  },
  {
    group: 'Academic',
    items: [
      { label: 'Programmes', href: '/admin/programmes', icon: 'School' },
      { label: 'Courses', href: '/admin/courses', icon: 'BookOpen' },
      { label: 'Modules & Lessons', href: '/admin/modules', icon: 'List' },
      { label: 'Cohorts', href: '/admin/cohorts', icon: 'Calendar' },
    ],
  },
  {
    group: 'Assessment',
    items: [
      { label: 'Assessments', href: '/admin/assessments', icon: 'CheckCircle' },
      { label: 'Scenarios', href: '/admin/scenarios', icon: 'Edit' },
      { label: 'Challenges', href: '/admin/challenges', icon: 'Calendar' },
      { label: 'Grading Queue', href: '/admin/grading', icon: 'ClipboardList' },
      { label: 'Rubrics', href: '/admin/rubrics', icon: 'ListChecks' },
      { label: 'Final Project Reviews', href: '/admin/final-project-reviews', icon: 'ClipboardList' },
    ],
  },
  {
    group: 'Students',
    items: [
      { label: 'Enrolments', href: '/admin/enrolments', icon: 'UserPlus' },
      { label: 'Submissions', href: '/admin/submissions', icon: 'FileUpload' },
      { label: 'Badges & Certificates', href: '/admin/certificates', icon: 'Award' },
    ],
  },
  {
    group: 'Finance',
    items: [
      { label: 'Payments', href: '/admin/payments', icon: 'CreditCard' },
      { label: 'Reconciliation', href: '/admin/reconciliation', icon: 'Banknote' },
    ],
  },
]

// --- Mock student progress data (Phase 8 preview only) -----------------------

export const MOCK_ENROLMENTS = [
  {
    id: 'enr-1',
    profile_id: 'profile-1',
    programme_id: 'prog-1',
    cohort_id: null,
    application_id: null,
    student_id: 'IDP-2024-00123',
    enrolment_reference: 'IDP-2024-00123-ENR',
    status: 'active' as const,
    enrolled_at: '2025-01-06T00:00:00Z',
    completed_at: null,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
  {
    id: 'enr-2',
    profile_id: 'profile-1',
    programme_id: 'prog-2',
    cohort_id: null,
    application_id: null,
    student_id: 'IDP-2024-00123',
    enrolment_reference: 'IDP-2024-00123-ENR-2',
    status: 'active' as const,
    enrolled_at: '2025-01-06T00:00:00Z',
    completed_at: null,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
]

export const MOCK_LESSON_COMPLETIONS = [
  {
    id: 'lc-1',
    profile_id: 'profile-1',
    lesson_id: 'lesson-1',
    completed_at: '2025-01-06T08:00:00Z',
  },
]

export const MOCK_MODULES = [
  {
    id: 'module-1',
    course_id: 'course-1',
    title: 'Module 1: Foundations',
    position: 1,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
  {
    id: 'module-2',
    course_id: 'course-1',
    title: 'Module 2: Controls',
    position: 2,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
  {
    id: 'module-3',
    course_id: 'course-2',
    title: 'Module 1: AI Governance Basics',
    position: 1,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
]

export const MOCK_LESSONS = [
  {
    id: 'lesson-1',
    module_id: 'module-1',
    title: 'Introduction to the NDPA',
    slug: 'introduction-to-the-ndpa',
    lesson_type: 'read' as const,
    content: {},
    duration_minutes: 15,
    position: 1,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
  {
    id: 'lesson-2',
    module_id: 'module-1',
    title: 'Lawful bases for processing',
    slug: 'lawful-bases-for-processing',
    lesson_type: 'read' as const,
    content: {},
    duration_minutes: 20,
    position: 2,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
  {
    id: 'lesson-3',
    module_id: 'module-2',
    title: 'Implementing access controls',
    slug: 'implementing-access-controls',
    lesson_type: 'read' as const,
    content: {},
    duration_minutes: 25,
    position: 1,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
  {
    id: 'lesson-4',
    module_id: 'module-3',
    title: 'Responsible AI principles',
    slug: 'responsible-ai-principles',
    lesson_type: 'read' as const,
    content: {},
    duration_minutes: 20,
    position: 1,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
]

export const MOCK_COURSES = [
  {
    id: 'course-1',
    programme_id: 'prog-1',
    title: 'Data Protection & Privacy — Core',
    slug: 'data-protection-privacy-core',
    description: 'Foundations of the Nigerian NDPA and UK GDPR.',
    status: 'published' as const,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
  {
    id: 'course-2',
    programme_id: 'prog-2',
    title: 'AI Governance — Core',
    slug: 'ai-governance-core',
    description: 'Responsible AI governance, ethics, risk and assurance.',
    status: 'published' as const,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
]

export const MOCK_VIDEO_PLAYBACK = [
  {
    id: 'vpp-1',
    profile_id: 'profile-1',
    lesson_id: 'lesson-1',
    watch_seconds: 450,
    duration_seconds: 900,
    completed: false,
    last_watched_at: '2025-01-06T08:30:00Z',
  },
]

// --- Mock assessment data (Phase 10 preview only) ----------------------------

export const MOCK_ASSESSMENTS = [
  {
    id: 'asm-1',
    course_id: 'course-1',
    module_id: null,
    title: 'NDPA Foundations Assessment',
    description: 'Three-scenario assessment on Nigerian NDPA compliance.',
    pass_threshold_pct: 70,
    max_attempts: 3,
    position: 1,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
]

export const MOCK_ASSESSMENT_SCENARIOS = [
  {
    id: 'scen-1',
    assessment_id: 'asm-1',
    title: 'Scenario 1: Lawful basis',
    prompt: 'A marketing team wants to send promotional emails to collected business cards. Which lawful basis applies?',
    scenario_type: 'multiple_choice' as const,
    points: 1,
    position: 1,
    answer_key: { correct: 'consent' },
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
  {
    id: 'scen-2',
    assessment_id: 'asm-1',
    title: 'Scenario 2: Data subject request',
    prompt: 'A customer requests deletion of their personal data. What is the required response window?',
    scenario_type: 'short_answer' as const,
    points: 1,
    position: 2,
    answer_key: { correct: '30 days' },
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
  {
    id: 'scen-3',
    assessment_id: 'asm-1',
    title: 'Scenario 3: Third-party sharing',
    prompt: 'HR shares payroll data with an external payroll provider. What must be in place first?',
    scenario_type: 'case_study' as const,
    points: 1,
    position: 3,
    answer_key: { correct: 'data processing agreement' },
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
]

export const MOCK_ASSESSMENT_ATTEMPTS = []

export const MOCK_ASSESSMENT_ANSWERS = []

// --- Mock grading/portfolio data (Phase 11 preview only) ---------------------

export const MOCK_RUBRICS = [
  {
    id: 'rubric-1',
    title: 'NDPA Foundations Rubric',
    description: 'Rubric for scoring the NDPA Foundations three-scenario assessment.',
    criteria: [
      { id: 'c1', title: 'Lawful basis identification', max_points: 3 },
      { id: 'c2', title: 'Data subject request handling', max_points: 3 },
      { id: 'c3', title: 'Third-party sharing controls', max_points: 4 },
    ],
    max_score: 10,
    is_active: true,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
]

export const MOCK_RUBRIC_CRITERIA = [
  {
    id: 'rc-1',
    rubric_id: 'rubric-1',
    title: 'Lawful basis identification',
    description: 'Correctly identifies the applicable lawful basis.',
    max_points: 3,
    position: 1,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
  {
    id: 'rc-2',
    rubric_id: 'rubric-1',
    title: 'Data subject request handling',
    description: 'Correctly states the response window and steps.',
    max_points: 3,
    position: 2,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
  {
    id: 'rc-3',
    rubric_id: 'rubric-1',
    title: 'Third-party sharing controls',
    description: 'Correctly identifies required safeguards before sharing.',
    max_points: 4,
    position: 3,
    created_at: '2025-01-06T00:00:00Z',
    updated_at: '2025-01-06T00:00:00Z',
  },
]

export const MOCK_ASSESSMENT_GRADES = []

export const MOCK_REASSESSMENT_REQUESTS = []

export const MOCK_PORTFOLIO_ITEMS = [
  {
    id: 'port-1',
    profile_id: 'profile-1',
    title: 'NDPA compliance memo',
    description: 'A one-page memo summarizing lawful-basis decisions for the marketing campaign.',
    artifact_url: null,
    assessment_id: 'asm-1',
    created_at: '2025-01-10T00:00:00Z',
    updated_at: '2025-01-10T00:00:00Z',
  },
]

// --- Mock final project data (Phase 12 preview only) ------------------------

export const MOCK_FINAL_PROJECTS = [
  {
    id: 'fp-1',
    profile_id: 'profile-1',
    title: 'NDPA compliance programme for a mid-size fintech',
    description:
      'A comprehensive data protection programme covering gap analysis, policy drafting, staff training, and breach-response procedures for a Nigerian fintech.',
    status: 'graded' as const,
    submission_url: null,
    submitted_at: '2025-03-10T00:00:00Z',
    graded_at: '2025-03-17T00:00:00Z',
    grade: 85,
    feedback: 'Strong grasp of NDPA obligations and practical remediation steps.',
    assessor_id: 'staff-1',
    created_at: '2025-02-20T00:00:00Z',
    updated_at: '2025-03-17T00:00:00Z',
  },
]

export const MOCK_FINAL_PROJECT_REVIEWS = [
  {
    id: 'fpr-1',
    project_id: 'fp-1',
    reviewer_id: 'staff-1',
    review_type: 'summative' as const,
    criteria_scores: { depth: 20, accuracy: 25, clarity: 20, recommendations: 20 },
    overall_score: 85,
    comments: 'Well-structured submission with clear, actionable recommendations.',
    submitted_at: '2025-03-17T00:00:00Z',
    created_at: '2025-03-17T00:00:00Z',
    updated_at: '2025-03-17T00:00:00Z',
  },
]
