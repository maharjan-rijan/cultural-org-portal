// Field definitions for the three official forms. Office-use boxes in the paper forms
// become review screens (Phase 5), so they are not part of the applicant form.

const f = (name, label, o = {}) => ({ name, label, type: "text", ...o });
const R = { required: true };
const pick = (name, label, values, o) =>
  f(name, label, {
    type: "select",
    options: [
      { value: "", label: "Select" },
      ...values.map((v) =>
        typeof v === "string" ? { value: v, label: v } : v,
      ),
    ],
    ...o,
  });

// Branch picker. DynamicForm fills these three from the server: district -> branches in that district -> local levels of that district.
const branchDistrict = f("branch_district", "जिल्ला / District", {
  type: "select",
  options: [],
  branchStep: "district",
  ...R,
});
const branch = f("branch", "शाखा / Branch", {
  type: "select",
  options: [],
  branchStep: "branch",
  ...R,
});
const level = f("level", "तह / Level (municipality)", {
  type: "select",
  options: [],
  branchStep: "level",
  ...R,
});
const committeeLevel = pick(
  "committee_level",
  "समिति तह / Committee level",
  ["Central", "Provincial", "District", "Local"],
  R,
);
const photo = f("photo", "फोटो / Passport-size photo", {
  type: "file",
  accept: "image/jpeg,image/png,image/webp",
  wide: true,
  hint: "Recent photo, JPG/PNG/WebP, up to 5 MB.",
  ...R,
});
const genders = [
  { value: "male", label: "Male / पुरुष" },
  { value: "female", label: "Female / महिला" },
  { value: "other", label: "Other / अन्य" },
];
const names = [
  f("name_np", "पूरा नाम (नेपाली) / Full name (Nepali)", R),
  f("name_en", "Full name (English)", R),
];
const dob = f("dob", "जन्म मिति / Date of birth", {
  type: "date",
  age: true,
  ...R,
});
const gender = pick("gender", "लिङ्ग / Gender", genders, R);
const idNo = (label = "नागरिकता/परिचयपत्र नं. / Citizenship or ID no.") =>
  f("id_no", label, R);
const nationality = f("nationality", "राष्ट्रियता / Nationality", R);
const mobile = f("mobile", "मोबाइल नं. / Mobile", { type: "tel", ...R });
const email = f("email", "इमेल / Email", { type: "email", ...R });
// Address: each level lists only what belongs to the one above (see GeoSelect). Overseas turns the lower levels into text boxes.
const geo = (name, label) =>
  f(name, label, { type: "select", options: [], geo: name, ...R });
const place = [
  geo("province", "प्रदेश / Province"),
  geo("district", "जिल्ला / District"),
  geo("municipality", "पालिका / Municipality"),
  geo("ward", "वडा नं. / Ward no."),
];
const declaration = (np, en, extra = []) => ({
  title: "घोषणा / Declaration",
  note: `${np}\n${en}`,
  fields: [
    f("agree", "म माथिको घोषणामा सहमत छु / I agree to the declaration above", {
      type: "checkbox",
      ...R,
    }),
    f("signature", "हस्ताक्षर (पूरा नाम) / Signature (type full name)", R),
    ...extra,
  ],
});

export const forms = {
  general: {
    title: "General member application",
    native: "साधारण सदस्यता आवेदन फाराम",
    prefix: "GM",
    login: false,
    sections: [
      {
        title: "शाखा छनोट / Select branch",
        fields: [branchDistrict, branch, level],
      },
      {
        title: "व्यक्तिगत विवरण / Personal details",
        fields: [
          photo,
          ...names,
          dob,
          gender,
          f("parent", "बुबा/आमाको नाम / Father’s or mother’s name", R),
          f("spouse", "पति/पत्नीको नाम / Spouse name", {
            disabledWhen: { field: "marital", value: "Single" },
          }),
          pick("marital", "वैवाहिक स्थिति / Marital status", [
            "Single",
            "Married",
            "Other",
          ]),
          idNo(),
          nationality,
        ],
      },
      {
        title: "सम्पर्क तथा ठेगाना / Contact & address",
        fields: [
          mobile,
          f("phone_alt", "वैकल्पिक फोन / Alternate phone", {
            type: "tel",
            optional: true,
          }),
          email,
          ...place,
          f("tole", "टोल/समुदाय / Tole or community"),
          f("address_perm", "स्थायी ठेगाना / Permanent address", R),
          f("same_address", "हालको ठेगाना स्थायी ठेगाना जस्तै छ / Same as permanent address", {
            type: "checkbox",
          }),
          f("address_curr", "हालको ठेगाना / Current address", {
            sameAs: { flag: "same_address", source: "address_perm" }, // copied from the permanent address and locked while the box is ticked
            ...R,
          }),
        ],
      },
      {
        title: "सदस्यता विवरण / Membership details",
        fields: [
          f("interest", "रुचि/योगदानको क्षेत्र / Area of interest", R),
          f(
            "experience",
            "भाषा/लिपि/संस्कृति अनुभव / Language, script or culture experience",
          ),
          f("reason", "आबद्ध हुन चाहनुको कारण / Reason for joining", {
            type: "textarea",
            wide: true,
            ...R,
          }),
        ],
      },
      declaration(
        "म/हामीले दिएको विवरण सत्य र सही रहेको घोषणा गर्दछु। संस्थाको विधान, नियम तथा आचारसंहिता पालना गर्नेछु।",
        "I declare that the information is true and correct, and I will follow the constitution, rules and code of conduct.",
      ),
    ],
  },
  executive: {
    title: "Executive member application / nomination",
    native: "कार्यकारी सदस्य आवेदन / मनोनयन फाराम",
    prefix: "EX",
    login: true,
    sections: [
      { title: "शाखा छनोट / Select branch", fields: [branchDistrict, branch] },
      {
        title: "व्यक्तिगत विवरण / Personal details",
        fields: [
          photo,
          ...names,
          dob,
          gender,
          f("parent", "बुबा/आमाको नाम / Parent name", R),
          nationality,
          idNo(),
          mobile,
          email,
          f("address_curr", "हालको ठेगाना / Current address", R),
          ...place,
        ],
      },
      {
        title: "पद तथा संगठनात्मक विवरण / Position / Organization",
        fields: [
          pick(
            "position",
            "प्रस्तावित पद / Proposed position",
            [
              "Chairperson",
              "Vice-Chairperson",
              "General Secretary",
              "Secretary",
              "Joint Secretary",
              "Treasurer",
              "Coordinator",
              "Executive Member",
              "Member",
            ],
            R,
          ),
          committeeLevel,
          pick("department", "सम्बन्धित विभाग/समिति / Department", [
            "Nepal Bhasa and Literature",
            "Nepal Lipi and Ranjana Lipi",
            "Newar Culture and Traditions",
            "Arts, Music, Dance and Theatre",
            "Heritage, History and Archaeology",
            "Research, Publications and Archives",
            "Education, Training, Youth and Students",
            "Organization Expansion, Publicity and IT",
          ]),
          f("unit", "शाखा/इकाइ / Branch or unit", R),
          f("member_no", "हालको सदस्यता नं. / Current member no.", R),
          f("member_since", "सदस्यता सुरु मिति / Member since", {
            type: "date",
            ...R,
          }),
        ],
      },
      {
        title: "अनुभव र योगदान / Experience & contribution",
        fields: [
          f("education", "शैक्षिक योग्यता / Education", R),
          f("profession", "पेशा/व्यवसाय / Profession"),
          ...[
            [
              "ngo_exp",
              "सामाजिक/सांस्कृतिक संस्थामा अनुभव / Experience in social or cultural bodies",
            ],
            [
              "contribution",
              "नेवा: भाषा, लिपि वा संस्कृतिमा योगदान / Contribution to language, script or culture",
            ],
            ["leadership", "नेतृत्व/व्यवस्थापन अनुभव / Leadership experience"],
            [
              "plan",
              "कार्ययोजना तथा दिन सक्ने योगदान / Action plan and contribution",
            ],
          ].map(([n, l]) =>
            f(n, l, {
              type: "textarea",
              wide: true,
              ...(n === "plan" ? R : {}),
            }),
          ),
        ],
      },
      declaration(
        "माथि उल्लेखित विवरण सत्य रहेको घोषणा गर्दछु। संस्थाको विधान, नीति, निर्णय र आचारसंहिता पालना गर्ने प्रतिबद्धता व्यक्त गर्दछु।",
        "I certify the information is accurate and commit to performing the responsibilities honestly under the constitution, policies, decisions and code of conduct.",
        [f("proposer", "प्रस्तावक/समर्थक (यदि लागू भएमा) / Proposer or supporter")],
      ),
    ],
  },
};
export const formTabs = Object.entries(forms).map(([k, v]) => ({
  to: k === "general" ? "/membership/apply" : `/membership/apply/${k}`,
  label: v.title,
  end: k === "general",
}));
