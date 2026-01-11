import { useEffect, useState } from "react";
import type { Activity } from "../types";

export function useActivity() {
  const [activity, setActivity] = useState<Activity[]>([]);

  useEffect(() => {
    const fetchLog = () => {
      fetch('/api/activity')
        .then(r => r.json())
        .then(setActivity)
        .catch(console.error);
    };
    fetchLog();
    const id = setInterval(fetchLog, 2000);
    return () => clearInterval(id);
  }, []);

  return activity;
}
