import { createBrowserRouter } from "react-router-dom";
import PublicLayout from "@/layouts/PublicLayout";
import AuthLayout from "@/layouts/AuthLayout";
import HomePage from "@/pages/public/HomePage";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import AboutPage from "@/pages/public/AboutPage";
import NewsPage from "@/pages/public/NewsPage";
import NewsDetailPage from "@/pages/public/NewsDetailPage";
import ContactPage from "@/pages/public/ContactPage";
import GalleryPage from "@/pages/public/GalleryPage";
import BranchesPage from "@/pages/public/BranchesPage";
import CommitteeIndexPage from "@/pages/public/CommitteeIndexPage";
import CommitteeLevelPage from "@/pages/public/CommitteeLevelPage";
import MembersIndexPage from "@/pages/public/MembersIndexPage";
import MembersRolePage from "@/pages/public/MembersRolePage";
import CulturePage from "@/pages/public/CulturePage";
import DownloadsPage from "@/pages/public/DownloadsPage";
import MembershipApplyPage from "@/pages/public/MembershipApplyPage";

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/about-us", element: <AboutPage /> },
      { path: "/branches", element: <BranchesPage /> },
      { path: "/news", element: <NewsPage /> },
      { path: "/news/:slug", element: <NewsDetailPage /> },
      { path: "/gallery", element: <GalleryPage /> },
      { path: "/contact", element: <ContactPage /> },
      { path: "/committee", element: <CommitteeIndexPage /> },
      { path: "/committee/:level", element: <CommitteeLevelPage /> },
      { path: "/members", element: <MembersIndexPage /> },
      { path: "/members/:role", element: <MembersRolePage /> },
      { path: '/membership/apply', element: <MembershipApplyPage /> },
      { path: "/culture", element: <CulturePage /> },
      { path: "/downloads", element: <DownloadsPage /> },
      {
        path: "*",
        element: (
          <h1 className="p-8 text-center text-2xl font-bold">
            404 - Page not found
          </h1>
        ),
      },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      // { path: '/forgot-password', element: <ForgotPasswordPage /> },
    ],
  },
]);
