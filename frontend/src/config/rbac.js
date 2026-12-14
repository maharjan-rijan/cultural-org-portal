// GENERATED from backend/app/Support/Rbac.php (the RBAC matrix). Change the matrix there, then regenerate this file.
// Hiding a button here is only a convenience; the API enforces the same rules.
export const MATRIX_MODULES = {
    "users": "Users and roles",
    "pages": "Pages (CMS)",
    "news": "News",
    "events": "Events",
    "gallery": "Gallery and media",
    "documents": "Documents",
    "members": "Members",
    "fees": "Membership fees",
    "donations": "Donations",
    "messages": "Messages",
    "settings": "Site settings",
    "audit": "Audit log"
};

export const MATRIX_PROFILES = {
    "super-admin": {
        "users": "CRUDP",
        "pages": "CRUDP",
        "news": "CRUDP",
        "events": "CRUDP",
        "gallery": "CRUDP",
        "documents": "CRUDP",
        "members": "CRUDP",
        "fees": "CRUDP",
        "donations": "CRUDP",
        "messages": "CRUDP",
        "settings": "CRUDP",
        "audit": "CRUDP"
    },
    "admin": {
        "users": "CRUD",
        "pages": "CRUD",
        "news": "CRUDP",
        "events": "CRUDP",
        "gallery": "CRUDP",
        "documents": "CRUDP",
        "members": "CRUD",
        "fees": "R",
        "donations": "R",
        "messages": "CRUD",
        "settings": "RU",
        "audit": "R"
    },
    "content-editor": {
        "pages": "CRU",
        "news": "CRU",
        "events": "CRU",
        "gallery": "CRU",
        "documents": "CRU"
    },
    "content-publisher": {
        "pages": "RP",
        "news": "RP",
        "events": "RP",
        "gallery": "RP",
        "documents": "RP"
    },
    "event-manager": {
        "news": "R",
        "events": "CRUD",
        "gallery": "CRU",
        "documents": "R",
        "members": "R",
        "messages": "R"
    },
    "membership-officer": {
        "users": "R",
        "members": "CRUP",
        "fees": "RU",
        "messages": "R"
    },
    "finance-officer": {
        "documents": "R",
        "members": "R",
        "fees": "CRUD",
        "donations": "CRUD",
        "audit": "R"
    },
    "branch-admin": {
        "users": "R",
        "news": "CR",
        "events": "CRU",
        "gallery": "CRU",
        "documents": "R",
        "members": "CRU",
        "fees": "R",
        "messages": "R"
    },
    "member": {
        "news": "R",
        "events": "R",
        "gallery": "R",
        "documents": "R",
        "members": "R",
        "fees": "R",
        "donations": "C",
        "messages": "C"
    }
};

export const MATRIX_ASSIGN = {
    "super-admin": [
        "super-admin"
    ],
    "admin": [
        "admin"
    ],
    "general-secretary": [
        "admin"
    ],
    "chairperson": [
        "content-publisher"
    ],
    "vice-chairperson": [
        "content-publisher",
        "event-manager"
    ],
    "secretary": [
        "content-editor"
    ],
    "treasurer": [
        "finance-officer"
    ],
    "executive-member": [],
    "branch-chairperson": [
        "branch-admin"
    ],
    "branch-secretary": [
        "content-editor"
    ],
    "branch-treasurer": [
        "finance-officer"
    ],
    "membership-officer": [
        "membership-officer"
    ],
    "member": []
};

export const MATRIX_OVERRIDES = {
    "general-secretary": {
        "users": "R",
        "settings": "R"
    }
};

export const MATRIX_RESPONSIBILITIES = {
    "super-admin": "Technical owner. Full control of every module, including site settings, roles and the audit log.",
    "admin": "Runs the organization site: users, pages, news, events, gallery, documents, members and messages. Reads fees and donations.",
    "general-secretary": "Organization secretary. Same working access as admin, but reads (does not assign) users and settings.",
    "chairperson": "Reviews and publishes pages, news, events, gallery and documents prepared by editors.",
    "vice-chairperson": "Publishes content like the chairperson and manages events and the gallery.",
    "secretary": "Central content editor: writes and edits pages, news, events, gallery and documents. Decides executive applications.",
    "treasurer": "Finance officer: records and manages membership fees and donations. Reads members and the audit log.",
    "executive-member": "Member of the executive: member access plus the full member list.",
    "branch-chairperson": "Runs the branch: reads users, writes news, manages branch events and gallery, edits branch members, reads fees.",
    "branch-secretary": "Branch content editor: writes and edits content for the branch.",
    "branch-treasurer": "Branch finance officer: records fees and donations for the branch.",
    "membership-officer": "Handles applications and members of the branch: creates, edits and approves members, updates fees.",
    "member": "Reads news, events, gallery and documents, updates their own profile, sees their own fees, donates and sends messages."
};

export const ROLE_LETTERS = {
    "super-admin": {
        "users": "CRUDP",
        "pages": "CRUDP",
        "news": "CRUDP",
        "events": "CRUDP",
        "gallery": "CRUDP",
        "documents": "CRUDP",
        "members": "CRUDP",
        "fees": "CRUDP",
        "donations": "CRUDP",
        "messages": "CRUDP",
        "settings": "CRUDP",
        "audit": "CRUDP"
    },
    "admin": {
        "users": "CRUD",
        "pages": "CRUD",
        "news": "CRUDP",
        "events": "CRUDP",
        "gallery": "CRUDP",
        "documents": "CRUDP",
        "members": "CRUD",
        "fees": "R",
        "donations": "CR",
        "messages": "CRUD",
        "settings": "RU",
        "audit": "R"
    },
    "chairperson": {
        "pages": "RP",
        "news": "RP",
        "events": "RP",
        "gallery": "RP",
        "documents": "RP",
        "members": "R",
        "fees": "R",
        "donations": "C",
        "messages": "C"
    },
    "vice-chairperson": {
        "pages": "RP",
        "news": "RP",
        "events": "CRUDP",
        "gallery": "CRUP",
        "documents": "RP",
        "members": "R",
        "messages": "CR",
        "fees": "R",
        "donations": "C"
    },
    "general-secretary": {
        "users": "R",
        "pages": "CRUD",
        "news": "CRUDP",
        "events": "CRUDP",
        "gallery": "CRUDP",
        "documents": "CRUDP",
        "members": "CRUD",
        "fees": "R",
        "donations": "CR",
        "messages": "CRUD",
        "settings": "R",
        "audit": "R"
    },
    "secretary": {
        "pages": "CRU",
        "news": "CRU",
        "events": "CRU",
        "gallery": "CRU",
        "documents": "CRU",
        "members": "R",
        "fees": "R",
        "donations": "C",
        "messages": "C"
    },
    "treasurer": {
        "documents": "R",
        "members": "R",
        "fees": "CRUD",
        "donations": "CRUD",
        "audit": "R",
        "news": "R",
        "events": "R",
        "gallery": "R",
        "messages": "C"
    },
    "executive-member": {
        "news": "R",
        "events": "R",
        "gallery": "R",
        "documents": "R",
        "members": "R",
        "fees": "R",
        "donations": "C",
        "messages": "C"
    },
    "branch-chairperson": {
        "users": "R",
        "news": "CR",
        "events": "CRU",
        "gallery": "CRU",
        "documents": "R",
        "members": "CRU",
        "fees": "R",
        "messages": "CR",
        "donations": "C"
    },
    "branch-secretary": {
        "pages": "CRU",
        "news": "CRU",
        "events": "CRU",
        "gallery": "CRU",
        "documents": "CRU",
        "members": "R",
        "fees": "R",
        "donations": "C",
        "messages": "C"
    },
    "branch-treasurer": {
        "documents": "R",
        "members": "R",
        "fees": "CRUD",
        "donations": "CRUD",
        "audit": "R",
        "news": "R",
        "events": "R",
        "gallery": "R",
        "messages": "C"
    },
    "membership-officer": {
        "users": "R",
        "members": "CRUP",
        "fees": "RU",
        "messages": "CR",
        "news": "R",
        "events": "R",
        "gallery": "R",
        "documents": "R",
        "donations": "C"
    },
    "member": {
        "news": "R",
        "events": "R",
        "gallery": "R",
        "documents": "R",
        "members": "R",
        "fees": "R",
        "donations": "C",
        "messages": "C"
    }
};

export const CONTENT_ROLES = [
    "super-admin",
    "admin",
    "chairperson",
    "vice-chairperson",
    "general-secretary",
    "secretary",
    "branch-chairperson",
    "branch-secretary"
];

/** "news.publish" => roles that hold it. */
export const MATRIX_PERMISSIONS = {
    "users.create": [
        "super-admin",
        "admin"
    ],
    "users.read": [
        "super-admin",
        "admin",
        "general-secretary",
        "branch-chairperson",
        "membership-officer"
    ],
    "users.update": [
        "super-admin",
        "admin"
    ],
    "users.delete": [
        "super-admin",
        "admin"
    ],
    "users.publish": [
        "super-admin"
    ],
    "pages.create": [
        "super-admin",
        "admin",
        "general-secretary",
        "secretary",
        "branch-secretary"
    ],
    "pages.read": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "branch-secretary"
    ],
    "pages.update": [
        "super-admin",
        "admin",
        "general-secretary",
        "secretary",
        "branch-secretary"
    ],
    "pages.delete": [
        "super-admin",
        "admin",
        "general-secretary"
    ],
    "pages.publish": [
        "super-admin",
        "chairperson",
        "vice-chairperson"
    ],
    "news.create": [
        "super-admin",
        "admin",
        "general-secretary",
        "secretary",
        "branch-chairperson",
        "branch-secretary"
    ],
    "news.read": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "treasurer",
        "executive-member",
        "branch-chairperson",
        "branch-secretary",
        "branch-treasurer",
        "membership-officer",
        "member"
    ],
    "news.update": [
        "super-admin",
        "admin",
        "general-secretary",
        "secretary",
        "branch-secretary"
    ],
    "news.delete": [
        "super-admin",
        "admin",
        "general-secretary"
    ],
    "news.publish": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary"
    ],
    "events.create": [
        "super-admin",
        "admin",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "branch-chairperson",
        "branch-secretary"
    ],
    "events.read": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "treasurer",
        "executive-member",
        "branch-chairperson",
        "branch-secretary",
        "branch-treasurer",
        "membership-officer",
        "member"
    ],
    "events.update": [
        "super-admin",
        "admin",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "branch-chairperson",
        "branch-secretary"
    ],
    "events.delete": [
        "super-admin",
        "admin",
        "vice-chairperson",
        "general-secretary"
    ],
    "events.publish": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary"
    ],
    "gallery.create": [
        "super-admin",
        "admin",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "branch-chairperson",
        "branch-secretary"
    ],
    "gallery.read": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "treasurer",
        "executive-member",
        "branch-chairperson",
        "branch-secretary",
        "branch-treasurer",
        "membership-officer",
        "member"
    ],
    "gallery.update": [
        "super-admin",
        "admin",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "branch-chairperson",
        "branch-secretary"
    ],
    "gallery.delete": [
        "super-admin",
        "admin",
        "general-secretary"
    ],
    "gallery.publish": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary"
    ],
    "documents.create": [
        "super-admin",
        "admin",
        "general-secretary",
        "secretary",
        "branch-secretary"
    ],
    "documents.read": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "treasurer",
        "executive-member",
        "branch-chairperson",
        "branch-secretary",
        "branch-treasurer",
        "membership-officer",
        "member"
    ],
    "documents.update": [
        "super-admin",
        "admin",
        "general-secretary",
        "secretary",
        "branch-secretary"
    ],
    "documents.delete": [
        "super-admin",
        "admin",
        "general-secretary"
    ],
    "documents.publish": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary"
    ],
    "members.create": [
        "super-admin",
        "admin",
        "general-secretary",
        "branch-chairperson",
        "membership-officer"
    ],
    "members.read": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "treasurer",
        "executive-member",
        "branch-chairperson",
        "branch-secretary",
        "branch-treasurer",
        "membership-officer",
        "member"
    ],
    "members.update": [
        "super-admin",
        "admin",
        "general-secretary",
        "branch-chairperson",
        "membership-officer"
    ],
    "members.delete": [
        "super-admin",
        "admin",
        "general-secretary"
    ],
    "members.publish": [
        "super-admin",
        "membership-officer"
    ],
    "fees.create": [
        "super-admin",
        "treasurer",
        "branch-treasurer"
    ],
    "fees.read": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "treasurer",
        "executive-member",
        "branch-chairperson",
        "branch-secretary",
        "branch-treasurer",
        "membership-officer",
        "member"
    ],
    "fees.update": [
        "super-admin",
        "treasurer",
        "branch-treasurer",
        "membership-officer"
    ],
    "fees.delete": [
        "super-admin",
        "treasurer",
        "branch-treasurer"
    ],
    "fees.publish": [
        "super-admin"
    ],
    "donations.create": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "treasurer",
        "executive-member",
        "branch-chairperson",
        "branch-secretary",
        "branch-treasurer",
        "membership-officer",
        "member"
    ],
    "donations.read": [
        "super-admin",
        "admin",
        "general-secretary",
        "treasurer",
        "branch-treasurer"
    ],
    "donations.update": [
        "super-admin",
        "treasurer",
        "branch-treasurer"
    ],
    "donations.delete": [
        "super-admin",
        "treasurer",
        "branch-treasurer"
    ],
    "donations.publish": [
        "super-admin"
    ],
    "messages.create": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "treasurer",
        "executive-member",
        "branch-chairperson",
        "branch-secretary",
        "branch-treasurer",
        "membership-officer",
        "member"
    ],
    "messages.read": [
        "super-admin",
        "admin",
        "vice-chairperson",
        "general-secretary",
        "branch-chairperson",
        "membership-officer"
    ],
    "messages.update": [
        "super-admin",
        "admin",
        "general-secretary"
    ],
    "messages.delete": [
        "super-admin",
        "admin",
        "general-secretary"
    ],
    "messages.publish": [
        "super-admin"
    ],
    "settings.create": [
        "super-admin"
    ],
    "settings.read": [
        "super-admin",
        "admin",
        "general-secretary"
    ],
    "settings.update": [
        "super-admin",
        "admin"
    ],
    "settings.delete": [
        "super-admin"
    ],
    "settings.publish": [
        "super-admin"
    ],
    "audit.create": [
        "super-admin"
    ],
    "audit.read": [
        "super-admin",
        "admin",
        "general-secretary",
        "treasurer",
        "branch-treasurer"
    ],
    "audit.update": [
        "super-admin"
    ],
    "audit.delete": [
        "super-admin"
    ],
    "audit.publish": [
        "super-admin"
    ],
    "users.review": [
        "super-admin",
        "admin",
        "general-secretary",
        "branch-chairperson",
        "membership-officer"
    ],
    "pages.review": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "branch-secretary"
    ],
    "news.review": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "branch-chairperson",
        "branch-secretary"
    ],
    "events.review": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "branch-chairperson",
        "branch-secretary"
    ],
    "gallery.review": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "branch-chairperson",
        "branch-secretary"
    ],
    "documents.review": [
        "super-admin",
        "admin",
        "chairperson",
        "vice-chairperson",
        "general-secretary",
        "secretary",
        "treasurer",
        "branch-chairperson",
        "branch-secretary",
        "branch-treasurer"
    ],
    "members.review": [
        "super-admin",
        "admin",
        "vice-chairperson",
        "general-secretary",
        "treasurer",
        "branch-chairperson",
        "branch-treasurer",
        "membership-officer"
    ],
    "fees.review": [
        "super-admin",
        "admin",
        "general-secretary",
        "treasurer",
        "branch-chairperson",
        "branch-treasurer",
        "membership-officer"
    ],
    "donations.review": [
        "super-admin",
        "admin",
        "general-secretary",
        "treasurer",
        "branch-treasurer"
    ],
    "messages.review": [
        "super-admin",
        "admin",
        "vice-chairperson",
        "general-secretary",
        "branch-chairperson",
        "membership-officer"
    ],
    "settings.review": [
        "super-admin",
        "admin",
        "general-secretary"
    ],
    "audit.review": [
        "super-admin",
        "admin",
        "general-secretary",
        "treasurer",
        "branch-treasurer"
    ]
};
