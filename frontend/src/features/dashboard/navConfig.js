// One sidebar for everybody. A section or item shows only when can(user, permission) is true.
export const navSections = [
  {
    title: 'Administration',
    permission: 'admin.access',
    items: [
      { label: 'Overview', to: '/admin', icon: 'grid', permission: 'admin.access', end: true },
      { label: 'Applications', to: '/admin/applications', icon: 'clipboard', permission: 'applications.review' },
      { label: 'Members', to: '/admin/members', icon: 'users', permission: 'members.view' },
      { label: 'Positions', to: '/admin/positions', icon: 'badge', permission: 'positions.review' },
      { label: 'My branch', to: '/admin/branch', icon: 'building', permission: 'branch.update' },
      { label: 'News and content', to: '/admin/content', icon: 'news', permission: 'posts.manage' },
      { label: 'Users and roles', to: '/admin/users', icon: 'shield', permission: 'users.manage' },
    ],
  },
  {
    title: 'My account',
    permission: 'member.access',
    items: [
      { label: 'My membership', to: '/member', icon: 'card', permission: 'member.access', end: true },
      { label: 'My profile', to: '/member/profile', icon: 'user', permission: 'member.access' },
    ],
  },
]
