import { useEffect, useState } from "react";
import api from "../api/axios";
import type { Account } from "../types";

// Platform ids (e.g. "twitter") the user currently has a connected account for
export function useConnectedPlatforms() {
  const [connected, setConnected] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get<Account[]>("/api/accounts")
      .then(({ data }) => {
        if (!cancelled) {
          setConnected(data.filter((a) => a.status === "connected").map((a) => a.platform));
        }
      })
      .catch(() => {
        // leave the list empty; pages show platforms as not connected
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { connected, loaded };
}
