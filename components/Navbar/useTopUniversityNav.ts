"use client";

import { useEffect, useState } from "react";
import type { NavLink } from "@/lib/navigation";
import {
  fetchAllUniversities,
  fetchTopRatedUniversities,
  topUniversityNav,
  type DiscoveryUniversity,
} from "@/lib/universities";

function useUniversityNav(
  load: () => Promise<DiscoveryUniversity[]>,
  initialItems: NavLink[],
) {
  const [items, setItems] = useState(initialItems);

  useEffect(() => {
    let cancelled = false;

    load()
      .then((universities) => {
        if (!cancelled) setItems(topUniversityNav(universities));
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });

    return () => {
      cancelled = true;
    };
  }, [load]);

  return items;
}

export function useTopUniversityNav(initialItems: NavLink[]) {
  return useUniversityNav(fetchTopRatedUniversities, initialItems);
}

export function useAllUniversityNav(initialItems: NavLink[]) {
  return useUniversityNav(fetchAllUniversities, initialItems);
}
