export const templateRegistry = {
  ntadash: {
    name: "NTADASH",
    tagline:
      "A complete workforce dashboard for time tracking, attendance, projects, and reports.",
    description:
      "NTADASH is a full dashboard template for managing time tracking, attendance, employees, projects, tasks, offices, leave, and reports. It is built with the Next.js App Router and Tailwind CSS v4, and ships with a deterministic demo dataset, a persistent client-side store, and a deep appearance system.",
    repo: "https://github.com/Ananta-TI/NTADASH",
    demo: "https://ntadash.vercel.app/dashboard",
    displayUrl: "ntadash.vercel.app/dashboard",
    previewImage: "/templates/ntadash-dashboard.png",
    stack: ["Next.js 16", "React 19", "Tailwind CSS v4"],
    tags: ["Dashboard", "Workforce", "Analytics"],
    highlights: [
      "Live time tracking with a running timer that persists in localStorage.",
      "Attendance, employees, projects, tasks, offices, leave, and reports in one dashboard.",
      "Five palettes plus custom colors, glass or solid surfaces, density, typography, and motion settings.",
      "Deterministic demo data with a one-click reset from Settings → Data.",
    ],
    sections: [
      "Dashboard",
      "Time tracking",
      "Attendance",
      "Employees",
      "Projects",
      "Tasks",
      "Offices",
      "Leave",
      "Reports",
      "Settings",
    ],
    command:
      "git clone https://github.com/Ananta-TI/NTADASH.git\ncd NTADASH\nnpm install\nnpm run dev",
  },
};

export const templateList = Object.entries(templateRegistry).map(
  ([id, template]) => ({ id, ...template })
);
