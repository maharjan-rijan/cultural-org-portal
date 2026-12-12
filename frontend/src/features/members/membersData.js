// The public Members section lists appointed positions only. General members are never shown publicly.
export const roles = [
  { key: 'organizer', title: 'Organizers', native: 'संयोजक', blurb: 'Volunteers who organize our programs, branches and campaigns.' },
  { key: 'office-manager', title: 'Office Managers', native: 'कार्यालय व्यवस्थापक', blurb: 'The staff and volunteers who keep our offices running day to day.' },
  { key: 'advisor', title: 'Advisors', native: 'सल्लाहकार', blurb: 'Senior guides who support the organization with experience and counsel.' },
  { key: 'executive', title: 'Executive Members', native: 'कार्यकारिणी सदस्य', blurb: 'Members of the executive committees, listed under their own branch.' },
]
export const roleByKey = Object.fromEntries(roles.map((r) => [r.key, r]))
