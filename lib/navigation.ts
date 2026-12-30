import { exploreProgramNav } from "@/lib/programNav";
import { topUniversityNav } from "@/lib/universities";

export type NavLink = {
  label: string;
  href: string;
  description?: string;
  children?: NavLink[];
};

export type NavItem = {
  label: string;
  href: string;
  children?: NavLink[];
};

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Explore Programs",
    href: "/programs",
    children: exploreProgramNav(),
  },
  {
    label: "Top Universities",
    href: "",
    children: topUniversityNav(),
  },
  {
    label: "Explore Universities",
    href: "",
    children: topUniversityNav(),
  },
 
  {
    label: "About Us",
    href: "/about",
  },
];

export const DRAWER_SECTIONS: { title: string; links: NavLink[] }[] = [
  {
    title: "Browse by stream",
    links: [
      { label: "Engineering", href: "/programs/undergraduate" },
      { label: "Management", href: "/programs/postgraduate" },
      { label: "Medical", href: "/programs/undergraduate" },
      { label: "Law", href: "/programs/undergraduate" },
      { label: "Design & Liberal Arts", href: "/programs/undergraduate" },
      { label: "Online Degrees", href: "/programs/online" },
    ],
  },
  {
    title: "Guidance",
    links: [
      { label: "Compare Universities", href: "/compare" },
      { label: "Course Finder", href: "/tools/course-finder" },
      { label: "College Predictor", href: "/tools/predictor" },
      { label: "Study Abroad", href: "/programs/study-abroad" },
      { label: "Career Tools", href: "/tools/career" },
    ],
  },
];

export const SEARCH_SUGGESTIONS = [
  { label: "MBA / PGDM", href: "/programs/postgraduate" },
  { label: "B.Tech programs", href: "/programs/undergraduate" },
  { label: "Study in the UK", href: "/programs/study-abroad" },
  { label: "Compare universities", href: "/compare" },
  { label: "Online degrees", href: "/programs/online" },
];
