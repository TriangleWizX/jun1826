const TIME_ZONE = "America/New_York";
const DEFAULT_HORIZON_MONTHS = 6;

const editorialLabels = {
  "best-first-conversation": "Best first conversation",
  "family-friendly": "Family friendly",
  "serious-test": "Serious test",
  "more-matches": "More matches",
  "watch-list": "Later watch list",
  "coach-review": "Coach review"
};

const filterKeys = {
  "best-first-conversation": "first",
  "family-friendly": "family",
  "serious-test": "serious",
  "more-matches": "reps",
  "watch-list": "watch",
  "coach-review": "review"
};

const audienceLabels = {
  kids: "kids",
  teens: "teens",
  adults: "adults"
};

const travelLabels = {
  nearby: "Nearby",
  regional: "Regional",
  "travel-event": "Travel event"
};

export const events = [
  {
    id: "good-fight-ny-winter-open-34092",
    name: "GOOD FIGHT: NY Winter Open",
    organizer: "Good Fight",
    startDate: "2026-12-05",
    endDate: "2026-12-05",
    timezone: TIME_ZONE,
    venueName: "JTS Sports Center",
    streetAddress: "115 Torne Valley Rd",
    city: "Hillburn",
    state: "NY",
    postalCode: "10931",
    sourceUrl: "https://goodfight.smoothcomp.com/en/event/34092",
    thumbnailPath: "/assets/images/good-fight-ny-winter-open-2026.webp",
    thumbnailAlt: "GOOD FIGHT: NY Winter Open tournament banner — Hillburn, NY, December 5, 2026",
    sports: ["bjj-gi", "bjj-nogi", "submission-grappling"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Submission-only; two matches per division guaranteed",
    formatLabel: "Gi, No-Gi, submission-only, pre-registration only",
    statusNote: "Register by Thu, Dec 3",
    registrationStatus: "open",
    registrationDeadline: "2026-12-03",
    rulesUrl: "https://www.goodfighttournament.com/rules/",
    weighInSummary: "One-pound allowance; same-day weigh-ins",
    refundSummary: "Cancel in Smoothcomp for a future-event coupon before the organizer deadline",
    uncontestedDivisionSummary: "Good Fight first moves uncontested competitors by weight or age, then contacts them if a suitable merge is unavailable",
    travelTier: "regional",
    editorialTag: "serious-test",
    coachNote: "Plan for same-day weigh-ins and ask Sandy whether the submission-only ruleset fits the student.",
    verificationStatus: "verified",
    verifiedAt: "2026-12-01"
  },
  {
    id: "naga-connecticut-33333",
    name: "NAGA Connecticut Grappling Championship",
    organizer: "NAGA",
    startDate: "2026-12-05",
    endDate: "2026-12-05",
    timezone: TIME_ZONE,
    venueName: "Danbury Sports Dome",
    streetAddress: "25 Shelter Rock Ln",
    city: "Danbury",
    state: "CT",
    postalCode: "06810",
    sourceUrl: "https://naga.smoothcomp.com/en/event/33333",
    thumbnailPath: "/assets/images/naga-connecticut-2026.webp",
    thumbnailAlt: "NAGA Connecticut Grappling Championship tournament banner — Danbury, CT, December 5, 2026",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Two-match bracket formats",
    formatLabel: "Gi, No-Gi",
    statusNote: "Register by Wed, Dec 2, 9:00 AM (late window to Fri, Dec 4)",
    registrationStatus: "open",
    registrationDeadline: "2026-12-02",
    rulesUrl: "https://www.nagafighter.com/naga-rules-divisions/",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "family-friendly",
    coachNote: "Close drive to Danbury with youth and adult Gi and No-Gi divisions.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "pride-61-34835",
    name: "PRIDE 61",
    organizer: "PRIDE BJJ",
    startDate: "2026-12-05",
    endDate: "2026-12-05",
    timezone: TIME_ZONE,
    venueName: "Hofstra University",
    streetAddress: "1000 Fulton Ave",
    city: "Hempstead",
    state: "NY",
    postalCode: "11549",
    sourceUrl: "https://smoothcomp.com/en/event/34835",
    thumbnailPath: "/assets/images/pride-61-2026.webp",
    thumbnailAlt: "PRIDE 61 tournament banner — Hempstead, NY, December 5, 2026",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "IBJJF rules",
    formatLabel: "Gi, No-Gi, IBJJF rules",
    statusNote: "Registration closed Nov 27",
    registrationStatus: "closed",
    registrationDeadline: "2026-11-27",
    rulesUrl: "https://ibjjf.com/books-videos",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "coach-review",
    coachNote: "Registration closed on Nov 27; Hillburn and Danbury remain open for Dec 5.",
    verificationStatus: "needs-review",
    reviewReason: "Registration closed; refund and uncontested division summaries unverified.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "newbreed-rahway-29888",
    name: "NEWBREED Rahway Winter Championship",
    organizer: "NEWBREED",
    startDate: "2026-12-13",
    endDate: "2026-12-13",
    timezone: TIME_ZONE,
    venueName: "Rahway Rec Center",
    streetAddress: "275 E Milton Ave",
    city: "Rahway",
    state: "NJ",
    postalCode: "07065",
    sourceUrl: "https://newbreedbjj.smoothcomp.com/en/event/29888",
    thumbnailPath: "/assets/images/newbreed-rahway-2026.webp",
    thumbnailAlt: "NEWBREED Rahway Winter Championship tournament banner — Rahway, NJ, December 13, 2026",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Double elimination",
    formatLabel: "Gi, No-Gi",
    statusNote: "Register by Wed, Dec 9",
    registrationStatus: "open",
    registrationDeadline: "2026-12-09",
    rulesUrl: "https://newbreedbjj.com/rules/",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "family-friendly",
    coachNote: "Sunday event in Rahway that keeps Saturday class in place.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "grappling-industries-connecticut-31437",
    name: "Grappling Industries Connecticut",
    organizer: "Grappling Industries",
    startDate: "2026-12-19",
    endDate: "2026-12-19",
    timezone: TIME_ZONE,
    venueName: "NYA Sports & Fitness",
    streetAddress: "4 Primrose St",
    city: "Newtown",
    state: "CT",
    postalCode: "06470",
    sourceUrl: "https://grapplingindustries.smoothcomp.com/en/event/31437",
    thumbnailPath: "/assets/images/grappling-industries-connecticut-2026-12.webp",
    thumbnailAlt: "Grappling Industries Connecticut tournament banner — Newtown, CT, December 19, 2026",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Round-robin",
    formatLabel: "Gi, No-Gi, round-robin, pre-registration only",
    statusNote: "Register by Tue, Dec 15",
    registrationStatus: "open",
    registrationDeadline: "2026-12-15",
    rulesUrl: "https://grapplingindustries.com/rules/",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "more-matches",
    coachNote: "Round-robin format in Newtown gives students multiple matches in one day.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "fuji-allentown-31176",
    name: "FUJI BJJ Allentown Winter Championship",
    organizer: "FUJI BJJ",
    startDate: "2026-12-19",
    endDate: "2026-12-19",
    timezone: TIME_ZONE,
    venueName: "Executive Education Academy",
    streetAddress: "555 Union Blvd",
    city: "Allentown",
    state: "PA",
    postalCode: "18109",
    sourceUrl: "https://fujibjj.smoothcomp.com/en/event/31176",
    thumbnailPath: "/assets/images/fuji-allentown-2026.webp",
    thumbnailAlt: "FUJI BJJ Allentown Winter Championship tournament banner — Allentown, PA, December 19, 2026",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Double elimination",
    formatLabel: "Gi, No-Gi",
    statusNote: "Register by Wed, Dec 16",
    registrationStatus: "open",
    registrationDeadline: "2026-12-16",
    rulesUrl: "https://fujibjj.com/pages/competition-rules",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "family-friendly",
    coachNote: "Family-friendly FUJI stop in Allentown sharing Saturday, December 19.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "naga-albany-34866",
    name: "NAGA Albany Grappling Championship",
    organizer: "NAGA",
    startDate: "2027-01-16",
    endDate: "2027-01-16",
    timezone: TIME_ZONE,
    venueName: "Washington Avenue Armory",
    streetAddress: "195 Washington Ave",
    city: "Albany",
    state: "NY",
    postalCode: "12210",
    sourceUrl: "https://naga.smoothcomp.com/en/event/34866",
    thumbnailPath: "/assets/images/naga-albany-2027.webp",
    thumbnailAlt: "NAGA Albany Grappling Championship tournament banner — Albany, NY, January 16, 2027",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Two-match bracket formats",
    formatLabel: "Gi, No-Gi",
    statusNote: "Register by Thu, Jan 14, 9:00 AM",
    registrationStatus: "open",
    registrationDeadline: "2027-01-14",
    rulesUrl: "https://www.nagafighter.com/naga-rules-divisions/",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "nearby",
    editorialTag: "family-friendly",
    coachNote: "Close drive north to Albany for our January team road trip.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "fuji-new-jersey-34545",
    name: "FUJI BJJ New Jersey Winter Championship",
    organizer: "FUJI BJJ",
    startDate: "2027-01-24",
    endDate: "2027-01-24",
    timezone: TIME_ZONE,
    venueName: "Raritan Valley Community College",
    streetAddress: "118 Lamington Rd",
    city: "Branchburg",
    state: "NJ",
    postalCode: "08876",
    sourceUrl: "https://fujibjj.smoothcomp.com/en/event/34545",
    thumbnailPath: "/assets/images/fuji-new-jersey-2027.webp",
    thumbnailAlt: "FUJI BJJ New Jersey Winter Championship tournament banner — Branchburg, NJ, January 24, 2027",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Double elimination",
    formatLabel: "Gi, No-Gi",
    statusNote: "Register by Thu, Jan 21",
    registrationStatus: "open",
    registrationDeadline: "2027-01-21",
    rulesUrl: "https://fujibjj.com/pages/competition-rules",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "family-friendly",
    coachNote: "Sunday FUJI event in Branchburg that keeps Saturday class in place.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "grappling-industries-syracuse-34275",
    name: "Grappling Industries Syracuse",
    organizer: "Grappling Industries",
    startDate: "2027-01-30",
    endDate: "2027-01-30",
    timezone: TIME_ZONE,
    venueName: "The Oncenter",
    streetAddress: "800 S State St",
    city: "Syracuse",
    state: "NY",
    postalCode: "13202",
    sourceUrl: "https://grapplingindustries.smoothcomp.com/en/event/34275",
    thumbnailPath: "/assets/images/grappling-industries-syracuse-2027.webp",
    thumbnailAlt: "Grappling Industries Syracuse tournament banner — Syracuse, NY, January 30, 2027",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Round-robin",
    formatLabel: "Gi, No-Gi, round-robin, pre-registration only",
    statusNote: "Register by Tue, Jan 26",
    registrationStatus: "open",
    registrationDeadline: "2027-01-26",
    rulesUrl: "https://grapplingindustries.com/rules/",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "travel-event",
    editorialTag: "watch-list",
    coachNote: "Longer drive to Syracuse with round-robin brackets for extra mat time.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "grappling-industries-new-jersey-32785",
    name: "Grappling Industries New Jersey",
    organizer: "Grappling Industries",
    startDate: "2027-02-07",
    endDate: "2027-02-07",
    timezone: TIME_ZONE,
    venueName: "Rahway Recreation Center",
    streetAddress: "275 E Milton Ave",
    city: "Rahway",
    state: "NJ",
    postalCode: "07065",
    sourceUrl: "https://grapplingindustries.smoothcomp.com/en/event/32785",
    thumbnailPath: "/assets/images/grappling-industries-new-jersey-2027.webp",
    thumbnailAlt: "Grappling Industries New Jersey tournament banner — Rahway, NJ, February 7, 2027",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Round-robin",
    formatLabel: "Gi, No-Gi, round-robin, pre-registration only",
    statusNote: "Register by Wed, Feb 3, 5:00 PM",
    registrationStatus: "open",
    registrationDeadline: "2027-02-03",
    rulesUrl: "https://grapplingindustries.com/rules/",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "more-matches",
    coachNote: "Sunday round-robin tournament in Rahway that keeps Saturday class in place.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "grappling-industries-brooklyn-36232",
    name: "Grappling Industries Brooklyn",
    organizer: "Grappling Industries",
    startDate: "2027-02-13",
    endDate: "2027-02-13",
    timezone: TIME_ZONE,
    venueName: "Major R. Owens Center",
    streetAddress: "1561 Bedford Ave",
    city: "Brooklyn",
    state: "NY",
    postalCode: "11225",
    sourceUrl: "https://grapplingindustries.smoothcomp.com/en/event/36232",
    thumbnailPath: "/assets/images/grappling-industries-brooklyn-2027.webp",
    thumbnailAlt: "Grappling Industries Brooklyn tournament banner — Brooklyn, NY, February 13, 2027",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Round-robin",
    formatLabel: "Gi, No-Gi, round-robin, pre-registration only",
    statusNote: "Register by Tue, Feb 9",
    registrationStatus: "open",
    registrationDeadline: "2027-02-09",
    rulesUrl: "https://grapplingindustries.com/rules/",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "more-matches",
    coachNote: "Round-robin stop in Brooklyn; first of three February tournament weekends.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "grappling-industries-saratoga-35402",
    name: "Grappling Industries Saratoga Springs",
    organizer: "Grappling Industries",
    startDate: "2027-02-20",
    endDate: "2027-02-20",
    timezone: TIME_ZONE,
    venueName: "Saratoga Springs City Center",
    streetAddress: "522 Broadway",
    city: "Saratoga Springs",
    state: "NY",
    postalCode: "12866",
    sourceUrl: "https://grapplingindustries.smoothcomp.com/en/event/35402",
    thumbnailPath: "/assets/images/grappling-industries-saratoga-2027.webp",
    thumbnailAlt: "Grappling Industries Saratoga Springs tournament banner — Saratoga Springs, NY, February 20, 2027",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Round-robin",
    formatLabel: "Gi, No-Gi, round-robin",
    statusNote: "Register by Tue, Feb 16",
    registrationStatus: "open",
    registrationDeadline: "2027-02-16",
    rulesUrl: "https://grapplingindustries.com/rules/",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "nearby",
    editorialTag: "more-matches",
    coachNote: "Closest February tournament for most of our Catskills families.",
    verificationStatus: "needs-review",
    reviewReason: "Pre-registration rule, refund, and uncontested division summaries require per-event confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "naga-long-island-35564",
    name: "NAGA Long Island Grappling Championship",
    organizer: "NAGA",
    startDate: "2027-02-21",
    endDate: "2027-02-21",
    timezone: TIME_ZONE,
    venueName: "All Sportz of Melville",
    streetAddress: "700 Ruland Rd",
    city: "Melville",
    state: "NY",
    postalCode: "11747",
    sourceUrl: "https://naga.smoothcomp.com/en/event/35564",
    thumbnailPath: "/assets/images/naga-long-island-2027.webp",
    thumbnailAlt: "NAGA Long Island Grappling Championship tournament banner — Melville, NY, February 21, 2027",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Two-match bracket formats",
    formatLabel: "Gi, No-Gi",
    statusNote: "Register by Fri, Feb 19, 9:00 AM",
    registrationStatus: "open",
    registrationDeadline: "2027-02-19",
    rulesUrl: "https://www.nagafighter.com/naga-rules-divisions/",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "family-friendly",
    coachNote: "Sunday Long Island option that keeps Saturday class in place.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "good-fight-nj-winter-open-36348",
    name: "GOOD FIGHT: NJ Winter Open",
    organizer: "Good Fight",
    startDate: "2027-02-27",
    endDate: "2027-02-27",
    timezone: TIME_ZONE,
    venueName: "SportsPlex at Metuchen",
    streetAddress: "215 Durham Ave",
    city: "Metuchen",
    state: "NJ",
    postalCode: "08840",
    sourceUrl: "https://goodfight.smoothcomp.com/en/event/36348",
    thumbnailPath: "/assets/images/good-fight-nj-winter-open-2027.webp",
    thumbnailAlt: "GOOD FIGHT: NJ Winter Open tournament banner — Metuchen, NJ, February 27, 2027",
    sports: ["bjj-gi", "bjj-nogi", "submission-grappling"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Submission-only",
    formatLabel: "Gi, No-Gi, submission-only, pre-registration only",
    statusNote: "Register by Thu, Feb 25",
    registrationStatus: "open",
    registrationDeadline: "2027-02-25",
    rulesUrl: "https://www.goodfighttournament.com/rules/",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "serious-test",
    coachNote: "Submission-only format in Metuchen; check with Sandy on division fit.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "pride-62-36548",
    name: "PRIDE 62",
    organizer: "PRIDE BJJ",
    startDate: "2027-03-13",
    endDate: "2027-03-13",
    timezone: TIME_ZONE,
    venueName: "Cherry Valley Sports",
    streetAddress: "290 Hempstead Tpke",
    city: "West Hempstead",
    state: "NY",
    postalCode: "11552",
    sourceUrl: "https://smoothcomp.com/en/event/36548",
    thumbnailPath: "/assets/images/pride-62-2027.webp",
    thumbnailAlt: "PRIDE 62 tournament banner — West Hempstead, NY, March 13, 2027",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "IBJJF rules",
    formatLabel: "Gi, No-Gi, IBJJF rules",
    statusNote: "Register by Fri, Mar 5",
    registrationStatus: "open",
    registrationDeadline: "2027-03-05",
    rulesUrl: "https://ibjjf.com/books-videos",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "serious-test",
    coachNote: "IBJJF-rules Saturday event in West Hempstead; shares the weekend with NJBJJF.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "njbjjf-new-jersey-open-36364",
    name: "NJBJJF New Jersey Open",
    organizer: "NJBJJF",
    startDate: "2027-03-14",
    endDate: "2027-03-14",
    timezone: TIME_ZONE,
    venueName: "Matawan Regional High School",
    streetAddress: "450 Atlantic Ave",
    city: "Matawan",
    state: "NJ",
    postalCode: "07747",
    sourceUrl: "https://smoothcomp.com/en/event/36364",
    thumbnailPath: "/assets/images/njbjjf-new-jersey-open-2027.webp",
    thumbnailAlt: "NJBJJF New Jersey Open tournament banner — Matawan, NJ, March 14, 2027",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "IBJJF rules",
    formatLabel: "Gi, No-Gi, IBJJF rules",
    statusNote: "Register by Sun, Mar 7",
    registrationStatus: "open",
    registrationDeadline: "2027-03-07",
    rulesUrl: "https://ibjjf.com/books-videos",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "serious-test",
    coachNote: "Sunday IBJJF-rules event in Matawan that keeps Saturday class in place.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  },
  {
    id: "grappling-industries-connecticut-34319",
    name: "Grappling Industries Connecticut",
    organizer: "Grappling Industries",
    startDate: "2027-03-20",
    endDate: "2027-03-20",
    timezone: TIME_ZONE,
    venueName: "NYA Sports & Fitness",
    streetAddress: "4 Primrose St",
    city: "Newtown",
    state: "CT",
    postalCode: "06470",
    sourceUrl: "https://grapplingindustries.smoothcomp.com/en/event/34319",
    thumbnailPath: "/assets/images/grappling-industries-connecticut-2027-03.webp",
    thumbnailAlt: "Grappling Industries Connecticut tournament banner — Newtown, CT, March 20, 2027",
    sports: ["bjj-gi", "bjj-nogi"],
    audiences: ["kids", "teens", "adults"],
    matchFormat: "Round-robin",
    formatLabel: "Gi, No-Gi, round-robin, pre-registration only",
    statusNote: "Register by Tue, Mar 16",
    registrationStatus: "open",
    registrationDeadline: "2027-03-16",
    rulesUrl: "https://grapplingindustries.com/rules/",
    weighInSummary: "Check Smoothcomp for weigh-in schedule",
    refundSummary: null,
    uncontestedDivisionSummary: null,
    travelTier: "regional",
    editorialTag: "more-matches",
    coachNote: "Spring round-robin return to Newtown for students wanting multiple matches.",
    verificationStatus: "needs-review",
    reviewReason: "Refund and uncontested division summaries require per-event Smoothcomp confirmation.",
    verifiedAt: "2026-12-01"
  }
];

function dateKeyInTimeZone(value, timeZone = TIME_ZONE) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date(value));
  const valueFor = (type) => parts.find((part) => part.type === type)?.value;
  return `${valueFor("year")}-${valueFor("month")}-${valueFor("day")}`;
}

function addMonths(dateKey, months) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target.toISOString().slice(0, 10);
}

function formatDate(dateKey) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(new Date(`${dateKey}T12:00:00Z`));
}

function formatTableDate(dateKey) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(`${dateKey}T12:00:00Z`));
}

function formatShortDeadline(dateKey) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric"
  }).format(new Date(`${dateKey}T12:00:00Z`));
}

function isExactEventUrl(value) {
  return /^https:\/\/[^\s]+\/event\/\d+(?:[/?#].*)?$/.test(value);
}

export function validateVerifiedEvent(event) {
  const missing = [];
  const requiredStrings = [
    "id",
    "name",
    "organizer",
    "startDate",
    "endDate",
    "timezone",
    "venueName",
    "streetAddress",
    "city",
    "state",
    "sourceUrl",
    "thumbnailPath",
    "thumbnailAlt",
    "matchFormat",
    "registrationStatus",
    "registrationDeadline",
    "rulesUrl",
    "weighInSummary",
    "refundSummary",
    "uncontestedDivisionSummary",
    "travelTier",
    "editorialTag",
    "coachNote",
    "verifiedAt"
  ];

  requiredStrings.forEach((field) => {
    if (typeof event[field] !== "string" || !event[field].trim()) missing.push(field);
  });
  if (!Array.isArray(event.sports) || !event.sports.length) missing.push("sports");
  if (!Array.isArray(event.audiences) || !event.audiences.length) missing.push("audiences");
  if (!event.audiences?.every((audience) => audienceLabels[audience])) missing.push("known audiences");
  if (!event.sports?.every((sport) => ["bjj-gi", "bjj-nogi", "submission-grappling"].includes(sport))) missing.push("known sports");
  if (!isExactEventUrl(event.sourceUrl)) missing.push("exact sourceUrl");
  if (!/^https:\/\//.test(event.rulesUrl || "")) missing.push("https rulesUrl");
  if (!event.thumbnailPath?.startsWith("/") || /^https?:/i.test(event.thumbnailPath)) missing.push("local thumbnailPath");
  if (event.timezone !== TIME_ZONE) missing.push("timezone");
  for (const field of ["startDate", "endDate", "registrationDeadline", "verifiedAt"]) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(event[field] || "")) missing.push(`${field} ISO date`);
  }
  if (event.endDate < event.startDate) missing.push("endDate on or after startDate");
  if (!editorialLabels[event.editorialTag]) missing.push("known editorialTag");
  if (!travelLabels[event.travelTier]) missing.push("known travelTier");
  if (event.coachNote?.length > 160) missing.push("coachNote <= 160 characters");
  return missing;
}

function decorateEvent(event) {
  const hasGi = event.sports.includes("bjj-gi");
  const hasNoGi = event.sports.includes("bjj-nogi");
  const sportLabel = hasGi && hasNoGi ? "Gi + No-Gi" : hasGi ? "Gi only" : hasNoGi ? "No-Gi only" : "Submission grappling";
  const address = [event.streetAddress, event.city, event.state, event.postalCode].filter(Boolean).join(", ");
  const smsBody = `Hi Sandy, I am considering ${event.name}. Is this event a good fit?`;

  return {
    ...event,
    endDate: event.endDate || event.startDate,
    dateLabel: formatDate(event.startDate),
    tableDateLabel: formatTableDate(event.startDate),
    placeLabel: [event.venueName, event.city].filter(Boolean).join(", "),
    registerLabel: event.registrationStatus === "closed" ? "Event page" : "Register",
    registrationDeadlineLabel: event.registrationDeadline ? formatDate(event.registrationDeadline) : "",
    locationLabel: [event.venueName, address].filter(Boolean).join(", "),
    audienceLabel: event.audiences.map((audience) => audienceLabels[audience] || audience).join(" · "),
    sportLabel,
    travelLabel: travelLabels[event.travelTier],
    editorialLabel: editorialLabels[event.editorialTag],
    filterKey: filterKeys[event.editorialTag],
    smsHref: `sms:+19177368649?body=${encodeURIComponent(smsBody)}`
  };
}

export function getPublishedEvents(records, now = new Date().toISOString(), horizonMonths = DEFAULT_HORIZON_MONTHS) {
  const today = dateKeyInTimeZone(now);
  const horizon = addMonths(today, horizonMonths);

  return records
    .filter((event) => event.verificationStatus === "verified")
    .filter((event) => validateVerifiedEvent(event).length === 0)
    .filter((event) => (event.endDate || event.startDate) >= today)
    .filter((event) => event.startDate <= horizon)
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name))
    .map(decorateEvent);
}

export function getTableEvents(records, now = new Date().toISOString()) {
  const today = dateKeyInTimeZone(now);

  return records
    .filter((event) => (event.endDate || event.startDate) >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name))
    .map(decorateEvent);
}

const duplicateIds = events.filter((event, index) => events.findIndex((candidate) => candidate.id === event.id) !== index);
if (duplicateIds.length) throw new Error(`Duplicate tournament IDs: ${duplicateIds.map((event) => event.id).join(", ")}`);

const invalidVerified = events
  .filter((event) => event.verificationStatus === "verified")
  .map((event) => ({ event, missing: validateVerifiedEvent(event) }))
  .filter(({ missing }) => missing.length);
if (invalidVerified.length) {
  throw new Error(invalidVerified.map(({ event, missing }) => `${event.id}: ${missing.join(", ")}`).join("\n"));
}

const evaluationNow = process.env.TOURNAMENTS_NOW || new Date().toISOString();
const evaluationToday = dateKeyInTimeZone(evaluationNow);
const published = getPublishedEvents(events, evaluationNow);
const tableEvents = getTableEvents(events, evaluationNow);
const nextDeadlineEvent = tableEvents
  .filter((event) => event.registrationStatus !== "closed" && event.registrationDeadline && event.registrationDeadline >= evaluationToday)
  .sort((a, b) => a.registrationDeadline.localeCompare(b.registrationDeadline) || a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name))[0] || null;
const nextDeadlineCallout = nextDeadlineEvent
  ? `Next deadline: ${nextDeadlineEvent.name}, ${formatShortDeadline(nextDeadlineEvent.registrationDeadline)}.`
  : "";
const publishedIds = new Set(published.map((event) => event.id));
const research = events.filter((event) => !publishedIds.has(event.id));
const lastChecked = events.reduce((latest, event) => event.verifiedAt > latest ? event.verifiedAt : latest, "");
const filterOptions = Object.entries(editorialLabels).map(([tag, label]) => ({
  key: filterKeys[tag],
  label
}));

const schemaJson = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: published.map((event, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "SportsEvent",
      name: event.name,
      startDate: event.startDate,
      endDate: event.endDate,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      eventStatus: "https://schema.org/EventScheduled",
      location: {
        "@type": "Place",
        name: event.venueName,
        address: {
          "@type": "PostalAddress",
          streetAddress: event.streetAddress,
          addressLocality: event.city,
          addressRegion: event.state,
          ...(event.postalCode ? { postalCode: event.postalCode } : {}),
          addressCountry: "US"
        }
      },
      url: event.sourceUrl
    }
  }))
});

export default {
  timeZone: TIME_ZONE,
  evaluationNow,
  lastChecked,
  lastCheckedLabel: formatDate(lastChecked),
  events,
  published,
  tableEvents,
  nextDeadlineCallout,
  research,
  filterOptions,
  schemaJson
};
