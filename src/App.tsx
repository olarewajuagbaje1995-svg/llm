import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { UnauthorizedPage } from '@/pages/public/Unauthorized'
import { AdminLoginPage } from '@/pages/admin/AdminLogin'
import { PublicShell } from '@/components/shells/PublicShell'
import { StudentShell } from '@/components/shells/StudentShell'
import { AdminShell } from '@/components/shells/AdminShell'
import { AuthProvider } from '@/components/auth/AuthProvider'
import { RequireAuth, RequireStudent, RequireStaff, GuestOnly } from '@/components/auth/RequireAuth'

// Public pages
import { HomePage } from '@/pages/public/Home'
import { AboutPage } from '@/pages/public/About'
import { ProgrammesPage } from '@/pages/public/Programmes'
import { ProgrammeDetailPage } from '@/pages/public/ProgrammeDetail'
import { HowItWorksPage } from '@/pages/public/HowItWorks'
import { AdmissionsPage } from '@/pages/public/Admissions'
import { FacultyPage } from '@/pages/public/Faculty'
import { ResourcesPage } from '@/pages/public/Resources'
import { CareerCentrePage } from '@/pages/public/CareerCentre'
import { VerifyCertificatePage } from '@/pages/public/VerifyCertificate'
import { PrivacyNoticePage } from '@/pages/public/PrivacyNotice'
import { ResetPasswordPage } from '@/pages/auth/ResetPassword'
import { CookieNoticePage } from '@/pages/public/CookieNotice'
import { TermsPage } from '@/pages/public/Terms'
import { RefundPolicyPage } from '@/pages/public/RefundPolicy'
import { FAQsPage } from '@/pages/public/FAQs'
import { ContactPage } from '@/pages/public/Contact'
import { LoginPage } from '@/pages/public/Login'
import { RegisterPage } from '@/pages/public/Register'
import { ForgotPasswordPage } from '@/pages/public/ForgotPassword'
import { ProfileCompletionPage } from '@/pages/public/ProfileCompletion'
import { ApplyPage } from '@/pages/public/Apply'

// Student pages
import { StudentOverviewPage } from '@/pages/student/Overview'
import { StudentCoursesPage } from '@/pages/student/Courses'
import { StudentCourseLessonsPage } from '@/pages/student/CourseLessons'
import { StudentProgrammePage } from '@/pages/student/Programme'
import { StudentChallengePage } from '@/pages/student/Challenge'
import { StudentLearningPage } from '@/pages/student/Learning'
import { StudentAssessmentsPage } from '@/pages/student/Assessments'
import { StudentAssessmentAttemptPage } from '@/pages/student/AssessmentAttempt'
import { StudentAssignmentsPage } from '@/pages/student/Assignments'
import { StudentPortfolioPage } from '@/pages/student/Portfolio'
import { StudentGradesPage } from '@/pages/student/Grades'
import { StudentFinalProjectPage } from '@/pages/student/FinalProject'
import { StudentBadgesPage } from '@/pages/student/Badges'
import { StudentCertificatesPage } from '@/pages/student/Certificates'
import { StudentAnnouncementsPage } from '@/pages/student/Announcements'
import { StudentSupportPage } from '@/pages/student/Support'
import { StudentPaymentsPage } from '@/pages/student/Payments'
import { StudentProfilePage } from '@/pages/student/Profile'

// Admin pages
import { AdminDashboardPage } from '@/pages/admin/Dashboard'
import { AdminSettingsPage } from '@/pages/admin/Settings'
import { AdminAuditPage } from '@/pages/admin/Audit'
import { AdminProgrammesPage } from '@/pages/admin/Programmes'
import { AdminCoursesPage } from '@/pages/admin/Courses'
import { AdminModulesPage } from '@/pages/admin/Modules'
import { AdminCohortsPage } from '@/pages/admin/Cohorts'
import { AdminChallengesPage } from '@/pages/admin/Challenges'
import { AdminAssessmentsPage } from '@/pages/admin/Assessments'
import { AdminScenariosPage } from '@/pages/admin/Scenarios'
import { AdminGradingPage } from '@/pages/admin/Grading'
import { AdminRubricsPage } from '@/pages/admin/Rubrics'
import { AdminEnrolmentsPage } from '@/pages/admin/Enrolments'
import { AdminSubmissionsPage } from '@/pages/admin/Submissions'
import { AdminCertificatesPage } from '@/pages/admin/Certificates'
import { AdminPaymentsPage } from '@/pages/admin/Payments'
import { AdminReconciliationPage } from '@/pages/admin/Reconciliation'
import { AdminFinalProjectReviewsPage } from '@/pages/admin/FinalProjectReviews'

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/" element={<PublicShell />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="programmes" element={<ProgrammesPage />} />
            <Route path="programmes/:slug" element={<ProgrammeDetailPage />} />
            <Route path="how-it-works" element={<HowItWorksPage />} />
            <Route path="admissions" element={<AdmissionsPage />} />
            <Route path="faculty" element={<FacultyPage />} />
            <Route path="resources" element={<ResourcesPage />} />
            <Route path="career-centre" element={<CareerCentrePage />} />
            <Route path="verify-certificate" element={<VerifyCertificatePage />} />
            <Route path="privacy-notice" element={<PrivacyNoticePage />} />
            <Route path="cookie-notice" element={<CookieNoticePage />} />
            <Route path="terms" element={<TermsPage />} />
            <Route path="refund-policy" element={<RefundPolicyPage />} />
            <Route path="faqs" element={<FAQsPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="unauthorized" element={<UnauthorizedPage />} />
            <Route path="admin/login" element={<GuestOnly><AdminLoginPage /></GuestOnly>} />
            <Route path="login" element={<GuestOnly><LoginPage /></GuestOnly>} />
            <Route path="register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
            <Route path="forgot-password" element={<GuestOnly><ForgotPasswordPage /></GuestOnly>} />
            <Route path="auth/reset" element={<ResetPasswordPage />} />
            <Route path="profile-completion" element={<RequireAuth><ProfileCompletionPage /></RequireAuth>} />
            <Route path="apply" element={<RequireStudent><ApplyPage /></RequireStudent>} />
            <Route path="apply/:programmeId" element={<RequireStudent><ApplyPage /></RequireStudent>} />
          </Route>

          {/* Student */}
          <Route path="student" element={<RequireStudent fallback="/unauthorized"><StudentShell /></RequireStudent>}>
            <Route index element={<StudentOverviewPage />} />
            <Route path="courses" element={<StudentCoursesPage />} />
            <Route path="courses/:courseId/lessons" element={<StudentCourseLessonsPage />} />
            <Route path="programme" element={<StudentProgrammePage />} />
            <Route path="challenge" element={<StudentChallengePage />} />
            <Route path="learning" element={<StudentLearningPage />} />
            <Route path="assessments" element={<StudentAssessmentsPage />} />
            <Route path="assessments/:assessmentId/attempt" element={<StudentAssessmentAttemptPage />} />
            <Route path="assignments" element={<StudentAssignmentsPage />} />
            <Route path="portfolio" element={<StudentPortfolioPage />} />
            <Route path="grades" element={<StudentGradesPage />} />
            <Route path="final-project" element={<StudentFinalProjectPage />} />
            <Route path="badges" element={<StudentBadgesPage />} />
            <Route path="certificates" element={<StudentCertificatesPage />} />
            <Route path="announcements" element={<StudentAnnouncementsPage />} />
            <Route path="support" element={<StudentSupportPage />} />
            <Route path="payments" element={<StudentPaymentsPage />} />
            <Route path="profile" element={<StudentProfilePage />} />
          </Route>

          {/* Admin */}
          <Route path="admin" element={<RequireStaff><AdminShell /></RequireStaff>}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="audit" element={<AdminAuditPage />} />
            <Route path="programmes" element={<AdminProgrammesPage />} />
            <Route path="courses" element={<AdminCoursesPage />} />
            <Route path="modules" element={<AdminModulesPage />} />
            <Route path="cohorts" element={<AdminCohortsPage />} />
            <Route path="challenges" element={<AdminChallengesPage />} />
            <Route path="assessments" element={<AdminAssessmentsPage />} />
            <Route path="assessments/:assessmentId/scenarios" element={<AdminScenariosPage />} />
            <Route path="scenarios" element={<AdminScenariosPage />} />
            <Route path="grading" element={<AdminGradingPage />} />
            <Route path="rubrics" element={<AdminRubricsPage />} />
            <Route path="enrolments" element={<AdminEnrolmentsPage />} />
            <Route path="submissions" element={<AdminSubmissionsPage />} />
            <Route path="certificates" element={<AdminCertificatesPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="reconciliation" element={<AdminReconciliationPage />} />
            <Route path="final-project-reviews" element={<AdminFinalProjectReviewsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
