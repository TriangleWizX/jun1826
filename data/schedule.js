export const schedule = {
  updated: "2026-08-19",
  pilot: {
    status: "pilot",
    timezone: "America/New_York",
    effectiveDate: "2026-09-08",
    measurementEndDate: "2026-10-23",
    reviewDate: "2026-10-26",
    verifiedDate: "2026-08-19",
    capacity: 12
  },

  groupClasses: [
    {
      id: "weekday-youth-teen-nogi-1700",
      days: ["Monday", "Wednesday"],
      start: "5:00 PM",
      end: "6:00 PM",
      audience: "Youth + Teen",
      ages: "5–17",
      format: "No-Gi"
    },
    {
      id: "tuesday-youth-teen-gi-1700",
      days: ["Tuesday", "Thursday"],
      start: "5:00 PM",
      end: "6:00 PM",
      audience: "Youth + Teen",
      ages: "5–17",
      format: "Gi"
    },
    {
      id: "friday-youth-teen-gi-lab-1700",
      days: ["Friday"],
      start: "5:00 PM",
      end: "6:00 PM",
      audience: "Youth + Teen",
      ages: "5–17",
      format: "Gi",
      publicLabel: "Friday Gi Lab"
    },
    {
      id: "weekday-adult-gi-1800",
      days: ["Monday", "Wednesday", "Thursday"],
      start: "6:00 PM",
      end: "7:00 PM",
      audience: "Adult",
      ages: "18+",
      format: "Gi"
    },
    {
      id: "weekday-adult-gi-1800-tue-fri",
      days: ["Tuesday", "Friday"],
      start: "6:00 PM",
      end: "7:00 PM",
      audience: "Adult",
      ages: "18+",
      format: "Gi"
    },
    {
      id: "saturday-adult-nogi",
      days: ["Saturday"],
      start: "9:00 AM",
      end: "10:00 AM",
      audience: "Adult",
      format: "No-Gi",
      publicLabel: "Saturday Start",
      note: "Youth and teens require Sandy's approval."
    },
    {
      id: "saturday-womens-foundations",
      days: ["Saturday"],
      start: "10:15 AM",
      end: "11:00 AM",
      audience: "Women",
      format: "No-Gi",
      publicLabel: "Women's Foundations"
    },
    {
      id: "saturday-coffee-open-mat",
      days: ["Saturday"],
      start: "11:00 AM",
      end: "11:45 AM",
      audience: "Adult",
      format: "Open Mat",
      publicLabel: "Coffee Open Mat",
      note: "All members welcome. Visitors on Day Pass or Ski Season Pass. Youth and teens require Sandy's approval."
    }
  ],

  privateCoaching: { scheduling: "by_request", display: "Private Coaching is scheduled separately by request.", publicRecurringSlots: [] }
};
