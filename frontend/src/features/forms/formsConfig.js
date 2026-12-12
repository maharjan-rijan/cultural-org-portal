// Field definitions for the three official forms. Office-use boxes in the paper forms
// become review screens (Phase 5), so they are not part of the applicant form.
import { branchChoices, provinceChoices } from '@/features/membership/membershipData'

const f = (name, label, o = {}) => ({ name, label, type: 'text', ...o })
const R = { required: true }
const pick = (name, label, values, o) =>
  f(name, label, { type: 'select', options: [{ value: '', label: 'Select' }, ...values.map((v) => (typeof v === 'string' ? { value: v, label: v } : v))], ...o })

const level = f('level', 'तह / Level', { type: 'select', options: provinceChoices.slice(1), ...R })
const branch = f('branch', 'शाखा / Branch', { type: 'select', options: branchChoices, ...R })
const photo = f('photo', 'फोटो / Passport-size photo', { type: 'file', accept: 'image/jpeg,image/png,image/webp', wide: true, hint: 'Recent photo, JPG/PNG/WebP, up to 5 MB.', ...R })
const genders = [{ value: 'male', label: 'Male / पुरुष' }, { value: 'female', label: 'Female / महिला' }, { value: 'other', label: 'Other / अन्य' }]
const names = [f('name_np', 'पूरा नाम (नेपाली) / Full name (Nepali)', R), f('name_en', 'Full name (English)', R)]
const dob = f('dob', 'जन्म मिति / Date of birth', { type: 'date', age: true, ...R })
const gender = pick('gender', 'लिङ्ग / Gender', genders, R)
const idNo = (label = 'नागरिकता/परिचयपत्र नं. / Citizenship or ID no.') => f('id_no', label, R)
const nationality = f('nationality', 'राष्ट्रियता / Nationality', R)
const mobile = f('mobile', 'मोबाइल नं. / Mobile', { type: 'tel', ...R })
const email = f('email', 'इमेल / Email', { type: 'email', ...R })
const place = [
  pick('province', 'प्रदेश / Province', provinceChoices.slice(1), R),
  f('district', 'जिल्ला / District', R),
  f('municipality', 'पालिका / Municipality', R),
  f('ward', 'वडा नं. / Ward no.', { type: 'number', ...R }),
]
const declaration = (np, en, extra = []) => ({
  title: 'घोषणा / Declaration',
  note: `${np}\n${en}`,
  fields: [f('agree', 'म माथिको घोषणामा सहमत छु / I agree to the declaration above', { type: 'checkbox', ...R }), f('signature', 'हस्ताक्षर (पूरा नाम) / Signature (type full name)', R), ...extra],
})

export const forms = {
  general: {
    title: 'General member application', native: 'साधारण सदस्यता आवेदन फाराम', prefix: 'GM', login: false,
    sections: [
      { title: 'शाखा छनोट / Select branch', fields: [branch, level] },
      { title: 'व्यक्तिगत विवरण / Personal details', fields: [photo, ...names, dob, gender,
        f('parent', 'बुबा/आमाको नाम / Father’s or mother’s name', R), f('spouse', 'पति/पत्नीको नाम / Spouse name'),
        pick('marital', 'वैवाहिक स्थिति / Marital status', ['Single', 'Married', 'Other']), idNo(), nationality] },
      { title: 'सम्पर्क तथा ठेगाना / Contact & address', fields: [mobile, f('phone_alt', 'वैकल्पिक फोन / Alternate phone', { type: 'tel', optional: true }), email, ...place,
        f('tole', 'टोल/समुदाय / Tole or community'), f('address_perm', 'स्थायी ठेगाना / Permanent address', R), f('address_curr', 'हालको ठेगाना / Current address', R)] },
      { title: 'सदस्यता विवरण / Membership details', fields: [
        f('interest', 'रुचि/योगदानको क्षेत्र / Area of interest', R), f('experience', 'भाषा/लिपि/संस्कृति अनुभव / Language, script or culture experience'),
        f('reason', 'आबद्ध हुन चाहनुको कारण / Reason for joining', { type: 'textarea', wide: true, ...R })] },
      declaration('म/हामीले दिएको विवरण सत्य र सही रहेको घोषणा गर्दछु। संस्थाको विधान, नियम तथा आचारसंहिता पालना गर्नेछु।',
        'I declare that the information is true and correct, and I will follow the constitution, rules and code of conduct.'),
    ],
  },
  executive: {
    title: 'Executive member application / nomination', native: 'कार्यकारी सदस्य आवेदन / मनोनयन फाराम', prefix: 'EX', login: true,
    sections: [
      { title: 'शाखा छनोट / Select branch', fields: [branch] },
      { title: 'व्यक्तिगत विवरण / Personal details', fields: [photo, ...names, dob, gender, f('parent', 'बुबा/आमाको नाम / Parent name', R), nationality, idNo(), mobile, email, f('address_curr', 'हालको ठेगाना / Current address', R), ...place] },
      { title: 'पद तथा संगठनात्मक विवरण / Position / Organization', fields: [
        pick('position', 'प्रस्तावित पद / Proposed position', ['Chairperson', 'Vice-Chairperson', 'General Secretary', 'Secretary', 'Joint Secretary', 'Treasurer', 'Coordinator', 'Executive Member', 'Member'], R),
        level,
        pick('department', 'सम्बन्धित विभाग/समिति / Department', ['Nepal Bhasa and Literature', 'Nepal Lipi and Ranjana Lipi', 'Newar Culture and Traditions', 'Arts, Music, Dance and Theatre', 'Heritage, History and Archaeology', 'Research, Publications and Archives', 'Education, Training, Youth and Students', 'Organization Expansion, Publicity and IT']),
        f('unit', 'शाखा/इकाइ / Branch or unit', R), f('member_no', 'हालको सदस्यता नं. / Current member no.', R), f('member_since', 'सदस्यता सुरु मिति / Member since', { type: 'date', ...R })] },
      { title: 'अनुभव र योगदान / Experience & contribution', fields: [f('education', 'शैक्षिक योग्यता / Education', R), f('profession', 'पेशा/व्यवसाय / Profession'),
        ...[['ngo_exp', 'सामाजिक/सांस्कृतिक संस्थामा अनुभव / Experience in social or cultural bodies'], ['contribution', 'नेवा: भाषा, लिपि वा संस्कृतिमा योगदान / Contribution to language, script or culture'],
          ['leadership', 'नेतृत्व/व्यवस्थापन अनुभव / Leadership experience'], ['plan', 'कार्ययोजना तथा दिन सक्ने योगदान / Action plan and contribution']].map(([n, l]) => f(n, l, { type: 'textarea', wide: true, ...(n === 'plan' ? R : {}) }))] },
      declaration('माथि उल्लेखित विवरण सत्य रहेको घोषणा गर्दछु। संस्थाको विधान, नीति, निर्णय र आचारसंहिता पालना गर्ने प्रतिबद्धता व्यक्त गर्दछु।',
        'I certify the information is accurate and commit to performing the responsibilities honestly under the constitution, policies, decisions and code of conduct.',
        [f('proposer', 'प्रस्तावक/समर्थक (यदि लागू भएमा) / Proposer or supporter')]),
    ],
  },
  kyc: {
    title: 'Member identity verification (KYC)', native: 'सदस्य पहिचान तथा विवरण प्रमाणीकरण (KYC) फाराम', prefix: 'KYC', login: true,
    oneOf: ['doc_citizenship', 'doc_national_id', 'doc_passport'],
    sections: [
      { title: 'शाखा छनोट / Select branch', fields: [branch] },
      { title: 'सदस्यको पहिचान / Member identity', fields: [photo, ...names, dob, pick('gender', 'लिङ्ग / Gender', genders, R), nationality,
        f('parent', 'बुबा/आमाको नाम / Parent name', R), f('spouse', 'पति/पत्नीको नाम / Spouse name'),
        idNo('नागरिकता/राष्ट्रिय परिचयपत्र/पासपोर्ट नं. / ID or passport no.'), f('id_issuer', 'जारी जिल्ला/निकाय / Issuing district or office', R),
        f('id_issued', 'जारी मिति / Issue date', { type: 'date', ...R }), f('id_expiry', 'म्याद / Expiry (if any)', { type: 'date' }), f('member_no', 'सदस्यता नं. (भएमा) / Member no. (if any)')] },
      { title: 'ठेगाना तथा सम्पर्क / Address & contact', fields: [f('address_perm', 'स्थायी ठेगाना / Permanent address', R), f('address_curr', 'हालको ठेगाना / Current address', R), ...place,
        f('tole', 'टोल/समुदाय / Tole or community'), mobile, email, f('alt_contact', 'वैकल्पिक सम्पर्क व्यक्ति/फोन / Alternate contact')] },
      { title: 'पेशा तथा संस्थासँगको सम्बन्ध / Occupation & affiliation', fields: [f('profession', 'पेशा/व्यवसाय / Occupation', R), f('workplace', 'कार्यस्थल (ऐच्छिक) / Workplace'),
        f('unit', 'सम्बन्धित शाखा/इकाइ / Branch or unit', R), pick('category', 'सदस्यता श्रेणी / Membership category', ['General / साधारण', 'Executive / कार्यकारी', 'Other / अन्य'], R)] },
      { title: 'कागजात / Documents', note: 'JPG, PNG or PDF, up to 5 MB each.', fields: [
        ...[['doc_citizenship', 'नागरिकता प्रतिलिपि / Citizenship copy'], ['doc_national_id', 'राष्ट्रिय परिचयपत्र / National ID copy'], ['doc_passport', 'पासपोर्ट प्रतिलिपि / Passport copy'],
        ['doc_address', 'ठेगाना पुष्टि कागजात / Address proof'], ['doc_other', 'अन्य / Other']].map(([n, l]) => f(n, l, { type: 'file', accept: 'image/*,application/pdf' })),
        f('hint_docs', '', { type: 'note', text: 'Upload at least one of citizenship, national ID or passport.' })] },
      declaration('मैले उपलब्ध गराएको विवरण र कागजात सही रहेको घोषणा गर्दछु। प्रमाणीकरण तथा वैध प्रशासनिक प्रयोजनका लागि प्रयोग र सुरक्षित अभिलेख गर्न सहमति दिन्छु।',
        'I declare the information and documents are genuine, and consent to their use and secure retention for membership verification and organizational administration.'),
    ],
  },
}
export const formTabs = Object.entries(forms).map(([k, v]) => ({ to: k === 'general' ? '/membership/apply' : `/membership/apply/${k}`, label: v.title, end: k === 'general' }))
