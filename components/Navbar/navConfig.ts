import type { ComponentType, SVGProps } from "react";
import {
  AboutIcon,
  ProgramsIcon,
  ToolsIcon,
  UniversitiesIcon,
} from "@/components/icons";
import { NAV_ITEMS, type NavItem } from "@/lib/navigation";

export const NAV_ICONS: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  "Explore Programs": ProgramsIcon,
  "Top Universities": UniversitiesIcon,
  "Explore Universities": UniversitiesIcon,
  "Our Resources": AboutIcon,
  Blog: AboutIcon,
  Contact: AboutIcon,
  Compare: ToolsIcon,
};

function navItem(label: string, href: string): NavItem {
  return NAV_ITEMS.find((item) => item.label === label) ?? { label, href };
}

export const PRIMARY_NAV: NavItem[] = [
  navItem("Explore Programs", "/programs"),
  navItem("Top Universities", "/universities"),
  navItem("Explore Universities", "/universities"),
  // { label: "Our Resources", href: "/about" },
  { label: "Blog", href: "/blogs" },
  { label: "Contact", href: "/contact" },
  { label: "Compare", href: "/#compare" },
];
