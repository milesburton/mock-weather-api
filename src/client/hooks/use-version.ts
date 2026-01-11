import { useEffect, useState } from "react";
import type { Version } from "../types";

export function useVersion() {
  const [version, setVersion] = useState<Version | null>(null);

  useEffect(() => {
    const fetchVersion = () => {
      fetch('/api/version')
        .then(r => r.json())
        .then((newVersion: Version) => {
          if (version && version.commit !== newVersion.commit) {
            window.location.reload();
          }
          setVersion(newVersion);
        })
        .catch(console.error);
    };

    fetchVersion();
    const id = setInterval(fetchVersion, 5000);
    return () => clearInterval(id);
  }, [version]);

  return version;
}
