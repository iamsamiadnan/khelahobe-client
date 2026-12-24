import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "./api";

type State<T> = { path?: string; data?: T; error?: ApiError };

// GET with loading and error state. A new path shows loading again;
// reload() and a new refreshKey keep the old data on screen until the answer arrives
export function useApi<T>(path: string, refreshKey?: string) {
  const [state, setState] = useState<State<T>>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // A slower, older request must not overwrite a newer one
    let stale = false;
    api<T>(path).then(
      (data) => {
        if (!stale) setState({ path, data });
      },
      (error: ApiError) => {
        if (!stale) setState({ path, error });
      },
    );
    return () => {
      stale = true;
    };
  }, [path, refreshKey, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  const setData = useCallback((data?: T) => setState({ path, data }), [path]);
  const loading = state.path !== path;

  return {
    data: loading ? undefined : state.data,
    error: loading ? undefined : state.error,
    loading,
    reload,
    setData,
  };
}
