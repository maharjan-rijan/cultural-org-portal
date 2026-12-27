import { Navigate, createBrowserRouter } from "react-router-dom";

// ---------- Layouts and guards ----------
import PublicLayout from "@/layouts/PublicLayout";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import RequirePermission from "@/routes/RequirePermission";
import RequirePlainMember from "@/routes/RequirePlainMember";
import TwoFactorGate from "@/features/auth/components/TwoFactorGate";

// ---------- Public pages ----------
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
import PrivacyPage from "@/pages/public/PrivacyPage";
import VerifyPage from "@/pages/public/VerifyPage";
import ContactPage from "@/pages/public/ContactPage";
import MembershipApplyPage from "@/pages/public/MembershipApplyPage";
import NotFoundPage from "@/pages/NotFoundPage";

// ---------- Sign in ----------
import LoginPage from "@/pages/auth/LoginPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";

// ---------- Dashboard: everybody signed in ----------
import SettingsPage from "@/pages/SettingsPage";
import MemberOverviewPage from "@/pages/member/MemberOverviewPage";
import MemberProfilePage from "@/pages/member/MemberProfilePage";
import MyFeesPage from "@/pages/member/MyFeesPage";
import ExecutiveApplicationPage from "@/pages/member/ExecutiveApplicationPage";

// ---------- Dashboard: administration ----------
import AdminOverviewPage from "@/pages/admin/AdminOverviewPage";
import ApplicationsPage from "@/pages/admin/ApplicationsPage";
import ExecutiveApplicationsPage from "@/pages/admin/ExecutiveApplicationsPage";
import MembersAdminPage from "@/pages/admin/MembersAdminPage";
import PositionsPage from "@/pages/admin/PositionsPage";
import MyBranchPage from "@/pages/admin/MyBranchPage";
import ContentManagerPage from "@/pages/admin/ContentManagerPage";
import AboutAdminPage from "@/pages/admin/AboutAdminPage";
import MessagesPage from "@/pages/admin/MessagesPage";
import DownloadsAdminPage from "@/pages/admin/DownloadsAdminPage";
import PrivacyAdminPage from "@/pages/admin/PrivacyAdminPage";
import MembershipFormAdminPage from "@/pages/admin/MembershipFormAdminPage";
import UsersRolesPage from "@/pages/admin/UsersRolesPage";
import RolesAccessPage from "@/pages/admin/RolesAccessPage";
import FeesPage from "@/pages/admin/FeesPage";
import DonationsPage from "@/pages/admin/DonationsPage";

/** A page that needs one extra permission on top of the dashboard guard. */
const guarded = (permission, path, element) => ({
  element: <RequirePermission permission={permission} />,
  children: [{ path, element }],
});

// ---------- Public site ----------
const publicRoutes = [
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
  { path: "/gallery", element: <GalleryPage /> },

  { path: "/donate", element: <DonatePage /> },
  { path: "/downloads", element: <DownloadsPage /> },
  { path: "/privacy", element: <PrivacyPage /> },
  { path: "/verify", element: <VerifyPage /> },
  { path: "/verify/:memberNo", element: <VerifyPage /> },
  { path: "/contact", element: <ContactPage /> },
  { path: "/membership/apply", element: <MembershipApplyPage /> }, // can be closed from Dashboard > Membership form

  { path: "*", element: <NotFoundPage /> },
];

// ---------- Sign in ----------
const authRoutes = [
  { path: "/login", element: <LoginPage /> },
  // Self-registration is off for now: people apply with the membership form (/membership/apply).
  { path: "/register", element: <Navigate to="/membership/apply" replace /> },
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
  { path: "/reset-password", element: <ResetPasswordPage /> },
];

// ---------- My account (everyone signed in) ----------
const accountRoutes = [
  { path: "/member", element: <MemberOverviewPage /> },
  { path: "/member/profile", element: <MemberProfilePage /> },
  { path: "/member/fees", element: <MyFeesPage /> },
  { path: "/settings", element: <SettingsPage /> }, // every role: theme, language, text size
  // Executive application: general members only (not office bearers, not the super admin).
  {
    element: <RequirePlainMember />,
    children: [
      {
        path: "/membership/apply/executive",
        element: <MembershipApplyPage type="executive" />,
      },
      {
        path: "/member/executive-application",
        element: <ExecutiveApplicationPage />,
      },
    ],
  },
];

// ---------- Administration (staff). Each page also needs its own permission. ----------
const adminRoutes = [
  guarded("admin.access", "/admin", <AdminOverviewPage />),

  // Applications and members
  guarded("applications.review", "/admin/applications", <ApplicationsPage />),
  guarded(
    "executive-applications.review",
    "/admin/executive-applications",
    <ExecutiveApplicationsPage />,
  ),
  guarded("members.view", "/admin/members", <MembersAdminPage />),
  guarded("positions.review", "/admin/positions", <PositionsPage />),
  guarded("branch.update", "/admin/branch", <MyBranchPage />),

  // Culture, News, Gallery: super admin, secretary, branch secretary
  {
    path: "/admin/content",
    element: <Navigate to="/admin/content/culture" replace />,
  },
  guarded(
    "content.manage",
    "/admin/content/culture",
    <ContentManagerPage key="culture" type="culture" />,
  ),
  guarded(
    "content.manage",
    "/admin/content/news",
    <ContentManagerPage key="news" type="news" />,
  ),
  guarded(
    "content.manage",
    "/admin/content/gallery",
    <ContentManagerPage key="gallery" type="gallery" />,
  ),

  // Website pages and settings
  guarded("about.manage", "/admin/about", <AboutAdminPage />),
  guarded("messages.read", "/admin/messages", <MessagesPage />),
  guarded("downloads.manage", "/admin/downloads", <DownloadsAdminPage />),
  guarded("privacy.manage", "/admin/privacy", <PrivacyAdminPage />),
  guarded(
    "membership-form.manage",
    "/admin/membership-form",
    <MembershipFormAdminPage />,
  ), // chairperson, super admin

  // Users and roles
  guarded("users.manage", "/admin/users", <UsersRolesPage />),
  guarded("users.read", "/admin/roles", <RolesAccessPage />),

  // Finance (RBAC matrix): the treasurer records, admin and others read, a branch sees its own branch.
  guarded("fees.review", "/admin/fees", <FeesPage />),
  guarded("donations.review", "/admin/donations", <DonationsPage />),
];

export const router = createBrowserRouter([
  { element: <PublicLayout />, children: publicRoutes },
  { element: <AuthLayout />, children: authRoutes },

  // Dashboard: sign-in required, then the emailed code for office roles (first login only), then one layout and one sidebar.
  {
    element: <RequirePermission permission="member.access" />,
    children: [
      {
        element: <TwoFactorGate />,
        children: [
          {
            element: <DashboardLayout />,
            children: [...accountRoutes, ...adminRoutes],
          },
        ],
      },
    ],
  },
]);
