
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  LockKeyhole,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserRound,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/components/auth/AuthProvider'

export function UnauthorizedPage() {
  const {
    user,
    roleError,
    refreshUser,
    isAuthenticated,
  } = useAuth()

  const isAuthenticatedWithNoRoles =
    isAuthenticated && user && user.roleCodes.length === 0

  return (
    <main className="min-h-screen overflow-x-clip bg-white text-[#152238]">
      <SEO
        title="Access Denied | IDPPAG Academy"
        description="Access to this IDPPAG Academy page is restricted. Sign in with an authorised account or return to the public website."
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#F5F3EE]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-0 h-full w-[48%] bg-[#EAE5D9] opacity-70"
          style={{
            clipPath: 'polygon(28% 0, 100% 0, 100% 100%, 0 100%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <div className="max-w-3xl">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#9A792B]">
              Account security
            </p>

            <h1 className="font-serif text-4xl font-medium leading-tight tracking-tight text-[#101D35] sm:text-5xl lg:text-6xl">
              Access restricted.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
              This area of the Academy is available only to accounts with the
              appropriate permissions. Check your account or choose the correct
              portal to continue.
            </p>

            <div className="mt-8">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to homepage
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main content */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-4xl space-y-8">

          {/* Access denied card */}
          <section className="border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <div className="mx-auto max-w-2xl text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center border border-[#E8DDBB] bg-[#F9F6ED] text-[#9A792B]">
                <ShieldAlert className="h-8 w-8" strokeWidth={1.5} />
              </div>

              <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
                HTTP 403 · Permission required
              </p>

              <h2 className="mt-4 font-serif text-2xl font-medium leading-snug text-[#101D35] sm:text-3xl">
                You don't have access to this page.
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                Your current account does not have the required permissions
                to access this area. You can sign in through the appropriate
                portal or contact the Academy if you believe this is a mistake.
              </p>

              {/* Account role information */}
              {isAuthenticatedWithNoRoles && (
                <div className="mt-9 border border-[#E8DDBB] bg-[#FAF8F2] p-5 text-left sm:p-6">

                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-white text-[#9A792B]">
                      <UserRound className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-[#101D35]">
                        Your account has no assigned role
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        You are signed in, but the Academy could not find an
                        assigned access role for your account.
                      </p>

                      <div className="mt-4 border border-slate-200 bg-white p-4">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                          Signed-in account
                        </p>

                        <p className="mt-2 break-all text-sm font-semibold text-[#101D35]">
                          {user.email ?? user.id}
                        </p>
                      </div>

                      {roleError && (
                        <div className="mt-4 border border-red-200 bg-red-50 p-4">
                          <p className="text-xs font-semibold text-red-800">
                            Role loading issue
                          </p>

                          <p className="mt-2 break-words text-xs leading-5 text-red-700">
                            {roleError}
                          </p>
                        </div>
                      )}

                      <p className="mt-4 text-xs leading-6 text-slate-600">
                        If you have recently registered, your account may
                        still need to be reviewed or assigned the appropriate
                        permissions by an administrator.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-3 border-t border-[#E8DDBB] pt-5 sm:flex-row">
                    <Button
                      size="sm"
                      onClick={() => refreshUser()}
                      className="gap-2 bg-[#101D35] text-white hover:bg-[#1C3153]"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Refresh permissions
                    </Button>

                    <Link to="/profile-completion">
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full border-slate-300 text-[#101D35] hover:border-[#C6A34A] hover:bg-white sm:w-auto"
                      >
                        Complete profile
                      </Button>
                    </Link>
                  </div>
                </div>
              )}

              {/* Portal selection */}
              <div className="mt-10 border-t border-slate-200 pt-8 text-left">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
                  Continue to your account
                </p>

                <h3 className="mt-3 font-serif text-2xl font-medium text-[#101D35]">
                  Choose your portal
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Select the appropriate sign-in area for your role.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">

                  {/* Admin portal */}
                  <Link
                    to="/admin/login"
                    className="group flex items-center gap-4 border border-slate-200 bg-white p-5 transition-colors hover:border-[#C6A34A] hover:bg-[#FAF9F6]"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#101D35] text-[#DCC47F]">
                      <LockKeyhole className="h-5 w-5" strokeWidth={1.7} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-semibold text-[#101D35]">
                        Admin Portal
                      </h4>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Administrative access
                      </p>
                    </div>

                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-[#9A792B]" />
                  </Link>

                  {/* Student portal */}
                  <Link
                    to="/login"
                    className="group flex items-center gap-4 border border-slate-200 bg-white p-5 transition-colors hover:border-[#C6A34A] hover:bg-[#FAF9F6]"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#F5F3EE] text-[#101D35]">
                      <UserRound className="h-5 w-5" strokeWidth={1.7} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-semibold text-[#101D35]">
                        Student Portal
                      </h4>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Learner account access
                      </p>
                    </div>

                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-[#9A792B]" />
                  </Link>
                </div>
              </div>

              {/* Homepage action */}
              <div className="mt-9">
                <Link to="/">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full gap-2 border-slate-300 text-[#101D35] hover:border-[#C6A34A] hover:bg-[#FAF9F6] sm:w-auto"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Return to homepage
                  </Button>
                </Link>
              </div>
            </div>
          </section>

          {/* Support section */}
          <section className="flex flex-col gap-5 border border-slate-200 bg-[#F7F8FA] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">

            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#101D35] text-[#DCC47F]">
                <ShieldCheck className="h-5 w-5" strokeWidth={1.7} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#101D35]">
                  Need help with your account?
                </h3>

                <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600">
                  Contact the Academy if you believe your access permissions
                  are incorrect.
                </p>
              </div>
            </div>

            <Link
              to="/contact"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
            >
              Contact support
              <ArrowRight className="h-4 w-4" />
            </Link>
          </section>

        </div>
      </section>

      {/* Bottom brand strip */}
      <div className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <p>IDPPAG Academy</p>
          <p>Knowledge, Inclusion and Impact</p>
        </div>
      </div>
    </main>
  )
}
