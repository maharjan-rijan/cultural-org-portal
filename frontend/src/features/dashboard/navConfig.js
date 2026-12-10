// Sidebar menus. An item is shown only when can(user, item.permission) is true.
export const adminNav = [
  { label: 'Overview', to: '/admin', icon: 'grid', permission: 'admin.access', end: true },
  { label: 'Applications', to: '/admin/applications', icon: 'clipboard', permission: 'applications.manage' },
  { label: 'Members', to: '/admin/members', icon: 'users', permission: 'members.view' },
  { label: 'News and content', to: '/admin/content', icon: 'news', permission: 'posts.manage' },
  { label: 'Payments', to: '/admin/payments', icon: 'wallet', permission: 'payments.view' },
  { label: 'Users and roles', to: '/admin/users', icon: 'shield', permission: 'users.manage' },
]

export const memberNav = [
  { label: 'Overview', to: '/member', icon: 'grid', permission: 'member.access', end: true },
  { label: 'My profile', to: '/member/profile', icon: 'user', permission: 'member.access' },
  { label: 'My payments', to: '/member/payments', icon: 'wallet', permission: 'member.access' },
]
