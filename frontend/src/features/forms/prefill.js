/** Starting values for the executive form, taken from the signed-in member's profile. Empty values are left out. */
export function executivePrefill(user) {
  if (!user) return {}
  const a = user.address ?? {}
  const v = {
    name_en: user.name, email: user.email, mobile: user.phone, dob: user.date_of_birth, gender: user.gender,
    member_no: user.member_no, member_since: user.member_since,
    province: a.province, district: a.district, municipality: a.municipality, ward: a.ward_no ? String(a.ward_no) : '',
    name_np: user.form_profile?.name_np, parent: user.form_profile?.parent, nationality: user.form_profile?.nationality, id_no: user.form_profile?.id_no,
    unit: user.branch?.name, position: 'Executive Member',
    address_curr: a.address, branch: user.branch_id ? String(user.branch_id) : '', profession: user.occupation,
  }
  return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== null && x !== undefined && x !== ''))
}
