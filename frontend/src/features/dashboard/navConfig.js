import { isPlainMember, seesAllBranches } from "@/config/permissions";

// One sidebar for everybody. A section, group or item shows only when can(user, permission) is true.
// An item with `children` is a dropdown group in the sidebar.
export const navSections = [
  {
    title: "Administration",
    permission: "admin.access",
    items: [
      {
        label: "Overview",
        to: "/admin",
        icon: "grid",
        permission: "admin.access",
        end: true,
      },
      {
        label: "About us",
        to: "/admin/about",
        icon: "home",
        permission: "about.manage",
      },
      {
        label: "Applications",
        to: "/admin/applications",
        icon: "clipboard",
        permission: "applications.review",
      },
      {
        label: "Executive applications",
        to: "/admin/executive-applications",
        icon: "star",
        permission: "executive-applications.review",
      },
      {
        label: "Members",
        to: "/admin/members",
        icon: "users",
        permission: "members.view",
      },
      {
        label: "Positions",
        to: "/admin/positions",
        icon: "badge",
        permission: "positions.review",
      },
      {
        label: "My branch",
        to: "/admin/branch",
        icon: "building",
        permission: "branch.update",
      },
      {
        label: "Content",
        icon: "content",
        permission: "content.manage",
        children: [
          {
            label: "Culture",
            to: "/admin/content/culture",
            icon: "culture",
            permission: "content.manage",
          },
          {
            label: "News",
            to: "/admin/content/news",
            icon: "news",
            permission: "content.manage",
          },
          {
            label: "Gallery",
            to: "/admin/content/gallery",
            icon: "gallery",
            permission: "content.manage",
          },
        ],
      },
      {
        label: "Finance",
        icon: "card",
        permission: "fees.review",
        children: [
          {
            label: "Membership fees",
            to: "/admin/fees",
            icon: "card",
            permission: "fees.review",
          },
          {
            label: "Donations",
            to: "/admin/donations",
            icon: "badge",
            permission: "donations.review",
          },
        ],
      },
      {
        label: "Messages",
        to: "/admin/messages",
        icon: "news",
        permission: "messages.read",
        visible: seesAllBranches,
      }, // central committee only
      {
        label: "PDF forms",
        to: "/admin/downloads",
        icon: "content",
        permission: "downloads.manage",
      },
      {
        label: "Membership form",
        to: "/admin/membership-form",
        icon: "clipboard",
        permission: "membership-form.manage",
      },
    ],
  },
  {
    title: "My account",
    permission: "member.access",
    items: [
      {
        label: "My membership",
        to: "/member",
        icon: "card",
        permission: "member.access",
        end: true,
      },
      {
        label: "My profile",
        to: "/member/profile",
        icon: "user",
        permission: "member.access",
      },
      {
        label: "My fees",
        to: "/member/fees",
        icon: "card",
        permission: "member.access",
      },
      {
        label: "Executive application",
        to: "/member/executive-application",
        icon: "star",
        permission: "executive.apply",
        visible: isPlainMember,
      }, // general members only
    ],
  },
  {
    // Every signed-in role sees this: theme, language, text size...
    title: "Preferences",
    permission: "member.access",
    items: [
      {
        label: "Privacy policy",
        to: "/admin/privacy",
        icon: "shield",
        permission: "privacy.manage",
      },
      {
        label: "Users and roles",
        to: "/admin/users",
        icon: "shield",
        permission: "users.manage",
      },
      {
        label: "Roles and access",
        to: "/admin/roles",
        icon: "shield",
        permission: "users.read",
      },
      {
        label: "Settings",
        to: "/settings",
        icon: "gear",
        permission: "member.access",
      },
    ],
  },
];
