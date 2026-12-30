"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { NavLink } from "@/lib/navigation";
import { ChevronDownIcon } from "@/components/icons";

type DropdownMenuProps = {
  id: string;
  label: string;
  href: string;
  items: NavLink[];
  open: boolean;
  active?: boolean;
  icon?: ReactNode;
  onOpen: () => void;
  onClose: () => void;
};

export function DropdownMenu({
  id,
  label,
  href,
  items,
  open,
  active = false,
  icon,
  onOpen,
  onClose,
}: DropdownMenuProps) {
  const wrapRef = useRef<HTMLLIElement>(null);
  const closeTimer = useRef<number | null>(null);
  const [openChild, setOpenChild] = useState<string | null>(null);

  const clearTimer = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const handleEnter = () => {
    clearTimer();
    onOpen();
  };

  const handleLeave = () => {
    clearTimer();
    closeTimer.current = window.setTimeout(() => {
      setOpenChild(null);
      onClose();
    }, 160);
  };

  useEffect(() => () => clearTimer(), []);

  useEffect(() => {
    if (!open) setOpenChild(null);
  }, [open]);

  const hasNested = items.some((item) => item.children);

  return (
    <li
      ref={wrapRef}
      className="relative"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <button
        type="button"
        className={`nav-link ${active ? "is-active" : ""}`}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={id}
        onClick={() => (open ? onClose() : onOpen())}
      >
        {icon}
        {label}
        <ChevronDownIcon
          className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={id}
        className={`nav-dropdown ${hasNested ? "" : "max-h-[min(70vh,520px)] overflow-y-auto"} ${open ? "nav-dropdown-open" : ""}`}
        role="menu"
        aria-label={label}
        aria-hidden={!open}
        inert={!open}
      >
        {href ? (
          <Link
            href={href}
            className="mb-1 block rounded-xl px-3 py-2 text-[13px] font-semibold text-[#FF2D8E] hover:bg-[#FFF0F7]"
            role="none"
            onClick={onClose}
          >
            View all {label.toLowerCase()}
          </Link>
        ) : null}
        {items.length === 0 ? (
          <p className="px-3 py-3 text-[13px] text-[#55556A]">Loading universities…</p>
        ) : null}
        {items.map((item) =>
          item.children ? (
            <div
              key={item.href}
              className="relative"
              onMouseEnter={() => setOpenChild(item.label)}
            >
              <button
                type="button"
                className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left hover:bg-[#F4EEFF] ${
                  openChild === item.label ? "bg-[#F4EEFF]" : ""
                }`}
                aria-expanded={openChild === item.label}
                aria-haspopup="true"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-medium text-[#17172A]">
                    {item.label}
                  </span>
                  {item.description ? (
                    <span className="mt-0.5 block text-[12px] leading-4 text-[#55556A]">
                      {item.description}
                    </span>
                  ) : null}
                </span>
                <ChevronDownIcon className="-rotate-90 h-3.5 w-3.5 shrink-0 text-[#8B7A9A]" />
              </button>
              {openChild === item.label ? (
                <div
                  className="absolute left-[calc(100%+6px)] top-0 z-[70] max-h-[min(70vh,520px)] w-[300px] overflow-y-auto rounded-2xl border border-[#EEE7F5] bg-white p-2 shadow-[0_16px_40px_rgba(106,27,154,0.12)]"
                  role="menu"
                  aria-label={item.label}
                >
                  <Link
                    href={item.href}
                    className="mb-1 block rounded-xl px-3 py-2 text-[13px] font-semibold text-[#FF2D8E] hover:bg-[#FFF0F7]"
                    onClick={onClose}
                  >
                    View all {item.label.toLowerCase()}
                  </Link>
                  {item.children.length ? (
                    item.children.map((child) => (
                      <Link
                        key={`${child.href}-${child.label}`}
                        href={child.href}
                        role="menuitem"
                        className="block rounded-xl px-3 py-2.5 hover:bg-[#F4EEFF]"
                        onClick={onClose}
                      >
                        <span className="block text-[14px] font-medium text-[#17172A]">
                          {child.label}
                        </span>
                        {child.description ? (
                          <span className="mt-0.5 block text-[12px] leading-4 text-[#55556A]">
                            {child.description}
                          </span>
                        ) : null}
                      </Link>
                    ))
                  ) : (
                    <p className="px-3 py-3 text-[13px] text-[#55556A]">
                      No courses in this category yet.
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          ) : (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              className="block rounded-xl px-3 py-2.5 hover:bg-[#F4EEFF]"
              onClick={onClose}
            >
              <span className="block text-[14px] font-medium text-[#17172A]">
                {item.label}
              </span>
              {item.description ? (
                <span className="mt-0.5 block text-[12px] leading-4 text-[#55556A]">
                  {item.description}
                </span>
              ) : null}
            </Link>
          ),
        )}
      </div>
    </li>
  );
}
