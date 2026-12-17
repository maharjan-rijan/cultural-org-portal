import { Navigate, createBrowserRouter } from "react-router-dom";

// Layouts and guards
import PublicLayout from "@/layouts/PublicLayout";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import RequirePermission from "@/routes/RequirePermission";
import SettingsPage from "@/pages/SettingsPage";
import PrivacyPage from "@/pages/public/PrivacyPage";
import PrivacyAdminPage from "@/pages/admin/PrivacyAdminPage";
import DownloadsAdminPage from "@/pages/admin/DownloadsAdminPage";
import MessagesPage from "@/pages/admin/MessagesPage";
import VerifyPage from "@/pages/public/VerifyPage";
import RequirePlainMember from "@/routes/RequirePlainMember";
import TwoFactorGate from "@/features/auth/components/TwoFactorGate";

// Public pages
import HomePage from "@/pages/public/HomePage";
import AboutPage from "@/pages/public/AboutPage";
import CulturePage from "@/pages/public/CulturePage";
import CommitteeIndexPage from "@/pages/public/CommitteeIndexPage";
import CommitteeLevelPage from "@/pages/public/CommitteeLevelPage";
import MembersIndexPage from "@/pages/public/MembersIndexPage";
import MembersRolePage from "@/pages/public/MembersRolePage";
import BranchesPage from "@/pages/public/BranchesPage";
import NewsPage from "@/pages/public/NewsPage";
import NewsDetailPage from "@/pages/public/NewsDetailPage";
import EventsPage from "@/pages/public/EventsPage";
import EventDetailPage from "@/pages/public/EventDetailPage";
import DonatePage from "@/pages/public/DonatePage";
import GalleryPage from "@/pages/public/GalleryPage";
import DownloadsPage from "@/pages/public/DownloadsPage";
import ContactPage from "@/pages/public/ContactPage";
import MembershipApplyPage from "@/pages/public/MembershipApplyPage";
import NotFoundPage from "@/pages/NotFoundPage";

// Auth pages
import LoginPage from "@/pages/auth/LoginPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";

// Dashboard (one layout for everybody; the sidebar shows what the role allows)
import AdminOverviewPage from "@/pages/admin/AdminOverviewPage";
import ApplicationsPage from "@/pages/admin/ApplicationsPage";
import MembersAdminPage from "@/pages/admin/MembersAdminPage";
import PositionsPage from "@/pages/admin/PositionsPage";
import MyBranchPage from "@/pages/admin/MyBranchPage";
import ContentManagerPage from "@/pages/admin/ContentManagerPage";
import ExecutiveApplicationsPage from "@/pages/admin/ExecutiveApplicationsPage";
import ExecutiveApplicationPage from "@/pages/member/ExecutiveApplicationPage";
import AboutAdminPage from "@/pages/admin/AboutAdminPage";
import UsersRolesPage from "@/pages/admin/UsersRolesPage";
import RolesAccessPage from "@/pages/admin/RolesAccessPage";
import FeesPage from "@/pages/admin/FeesPage";
import DonationsPage from "@/pages/admin/DonationsPage";
import MyFeesPage from "@/pages/member/MyFeesPage";
import MemberOverviewPage from "@/pages/member/MemberOverviewPage";
import MemberProfilePage from "@/pages/member/MemberProfilePage";

/** A page that needs one extra permission on top of the dashboard guard. */
const guarded = (permission, path, element) => ({
  element: <RequirePermission permission={permission} />,
  children: [{ path, element }],
});

export const router = createBrowserRouter([
  // ---------- Public site ----------
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <HomePage /> },

      { path: "/about", element: <AboutPage /> },
      { path: "/about-us", element: <Navigate to="/about" replace /> }, // old / alternative address

      { path: "/culture", element: <CulturePage /> },

      { path: "/committee", element: <CommitteeIndexPage /> },
      { path: "/committee/:level", element: <CommitteeLevelPage /> }, // central | provincial | district | local

      { path: "/members", element: <MembersIndexPage /> },
      { path: "/members/:role", element: <MembersRolePage /> }, // organizer | office-manager | advisor | executive

      { path: "/branches", element: <BranchesPage /> },
      { path: "/news", element: <NewsPage /> },
      { path: "/news/:slug", element: <NewsDetailPage /> },
      { path: "/events", element: <EventsPage /> },
      { path: "/events/:slug", element: <EventDetailPage /> },
      { path: "/donate", element: <DonatePage /> },
      { path: "/gallery", element: <GalleryPage /> },
      { path: "/downloads", element: <DownloadsPage /> },
      { path: "/privacy", element: <PrivacyPage /> },
      { path: "/verify", element: <VerifyPage /> },
      { path: "/verify/:memberNo", element: <VerifyPage /> },
      { path: "/contact", element: <ContactPage /> },
      { path: "/membership/apply", element: <MembershipApplyPage /> },

      { path: "*", element: <NotFoundPage /> },
    ],
  },

  // ---------- Sign in / register ----------
  {
    element: <AuthLayout />,
    children: [
      { path: "/login", element: <LoginPage /> },
      // Self-registration is off for now: people apply with the membership form (/membership/apply).
      { path: "/register", element: <Navigate to="/membership/apply" replace /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
      { path: "/reset-password", element: <ResetPasswordPage /> },
    ],
  },

  // ---------- Dashboard: one layout, one sidebar ----------
  {
    element: <RequirePermission permission="member.access" />,
    children: [
      {
        // Office roles confirm a code sent to their email once per sign-in.
        element: <TwoFactorGate />,
        children: [
      {
        element: <DashboardLayout />,
        children: [
          // My account (everyone signed in)
          { path: "/member", element: <MemberOverviewPage /> },
          { path: "/member/profile", element: <MemberProfilePage /> },
          { path: "/settings", element: <SettingsPage /> }, // every role: theme, language, text size
          // Executive application: general members only (not office bearers, not the super admin).
          {
            element: <RequirePlainMember />,
            children: [
              { path: "/membership/apply/executive", element: <MembershipApplyPage type="executive" /> },
              { path: "/member/executive-application", element: <ExecutiveApplicationPage /> },
            ],
          },

          // Administration (staff). Each page also needs its own permission.
          guarded("admin.access", "/admin", <AdminOverviewPage />),
          guarded(
            "applications.review",
            "/admin/applications",
            <ApplicationsPage />,
          ),
          guarded("members.view", "/admin/members", <MembersAdminPage />),
          guarded("positions.review", "/admin/positions", <PositionsPage />),
          guarded("branch.update", "/admin/branch", <MyBranchPage />),
          guarded(
            "executive-applications.review",
            "/admin/executive-applications",
            <ExecutiveApplicationsPage />,
          ),
          // Culture, News, Gallery: super admin, secretary, branch secretary
          { path: "/admin/content", element: <Navigate to="/admin/content/culture" replace /> },
          guarded("content.manage", "/admin/content/culture", <ContentManagerPage key="culture" type="culture" />),
          guarded("content.manage", "/admin/content/news", <ContentManagerPage key="news" type="news" />),
          guarded("content.manage", "/admin/content/gallery", <ContentManagerPage key="gallery" type="gallery" />),
          guarded("about.manage", "/admin/about", <AboutAdminPage />),
          guarded("messages.read", "/admin/messages", <MessagesPage />),
          guarded("privacy.manage", "/admin/privacy", <PrivacyAdminPage />),
          guarded("downloads.manage", "/admin/downloads", <DownloadsAdminPage />),
          guarded("users.manage", "/admin/users", <UsersRolesPage />),
          guarded("users.read", "/admin/roles", <RolesAccessPage />),

          // Finance (RBAC matrix): the treasurer records, admin and others read, a branch sees its own branch.
          guarded("fees.review", "/admin/fees", <FeesPage />),
          guarded("donations.review", "/admin/donations", <DonationsPage />),
          { path: "/member/fees", element: <MyFeesPage /> },
        ],
      },
        ],
      },
    ],
  },
]);
