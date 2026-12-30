"use client";

import { useEffect, useState } from "react";
import { fetchDiscoveryCourses, type DiscoveryCourse } from "@/lib/courseDiscovery";
import { HOME_PG_COURSES } from "@/lib/homeCourseCatalog";
import type { NavLink } from "@/lib/navigation";
import { exploreProgramNav } from "@/lib/programNav";

export function useExploreProgramNav(initialItems: NavLink[]) {
  const [items, setItems] = useState(initialItems);
  const [courses, setCourses] = useState<DiscoveryCourse[]>([]);

  useEffect(() => {
    let cancelled = false;

    fetchDiscoveryCourses()
      .then((rows) => {
        const next = rows.length ? rows : HOME_PG_COURSES;
        if (cancelled) return;
        setCourses(next);
        setItems(exploreProgramNav(next));
      })
      .catch(() => {
        if (cancelled) return;
        setCourses(HOME_PG_COURSES);
        setItems(exploreProgramNav(HOME_PG_COURSES));
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { items, courses };
}
