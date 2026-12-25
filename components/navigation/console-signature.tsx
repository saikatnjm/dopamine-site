"use client";

import { useEffect } from "react";
import { MAKER_LINKS } from "@/lib/maker-links";

// The maker's signature in the browser console (DevTools). Console only:
// nothing on the page, nothing stored, nothing sent.
const NAME = [
  "  ___       _ _        _   ",
  " / __| __ _(_) |____ _| |_ ",
  " \\__ \\/ _` | | / / _` |  _|",
  " |___/\\__,_|_|_\\_\\__,_|\\__|",
].join("\n");

const SLOTH = [
  "        .-''------''-.",
  "       /   .-.  .-.   \\        z",
  "      |   ( - )( - )   |     z",
  "       \\       __      /   z",
  "        '-..______..-'",
  "     ____/|________|\\____",
  "    |  C N G   ·   M E T E R  |",
  "    |  sloth speed: 3 km/h    |",
  "    '--(o)---------------(o)--'",
].join("\n");

let shown = false;

export function ConsoleSignature() {
  useEffect(() => {
    if (shown) return;
    shown = true;
    try {
      console.log(`%c\n${NAME}`, "color:#0b7d42;font-weight:bold;font-family:monospace;line-height:1.1");
      console.log("%cHottogol (হট্টগোল) — made by Saikat", "font-weight:bold");
      console.log(`%c${SLOTH}`, "color:#9a5b00;font-family:monospace;line-height:1.15");
      console.log("%cThe sloth is still faster than Dhaka traffic. 🦥", "font-style:italic");
      console.log(`⭐ Star it: ${MAKER_LINKS.repo}`);
      console.log(`👋 More of my work: ${MAKER_LINKS.portfolio}`);
      console.log(`☕ Buy me a coffee: ${MAKER_LINKS.coffee}`);
    } catch {
      // a console is never worth breaking the page for
    }
  }, []);
  return null;
}
