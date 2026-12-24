"use client";

import { useState, useSyncExternalStore } from "react";

/**
 * The query string the page was opened with, read in the browser.
 *
 * Pages must not read `searchParams` on the server: that makes the route
 * dynamic, so every visit (and every crawler hit) runs a Vercel function.
 * Instead the page is static and this returns "" for the first render (same as
 * the server HTML), then the real query once mounted. Later replaceState()
 * calls are ignored on purpose: it is the *landing* query.
 */
export function useLandingQuery(): string {
  const [store] = useState(() => {
    let query = "";
    return {
      // Runs after commit, when client-side navigations have updated the URL.
      subscribe(onChange: () => void) {
        query = window.location.search;
        onChange();
        return () => {};
      },
      read: () => query,
      server: () => "",
    };
  });
  return useSyncExternalStore(store.subscribe, store.read, store.server);
}
