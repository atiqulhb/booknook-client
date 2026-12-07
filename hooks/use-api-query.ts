"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ApiQueryState<T> =
  | { status: "loading"; data: null; error: null }
  | { status: "success"; data: T; error: null }
  | { status: "error"; data: null; error: unknown };

export type ApiQueryResult<T> = ApiQueryState<T> & {
  /** Re-run the request, e.g. after a mutation. */
  reload: () => void;
  /** Update the current success payload without a refetch. */
  mutate: (updater: (data: T) => T) => void;
};

function loadingState<T>(): ApiQueryState<T> {
  return { status: "loading", data: null, error: null };
}

/**
 * Small data-fetching primitive for the client pages.
 *
 * `key` identifies the request. When it changes, the previous request is
 * aborted and the state immediately reports `loading`, so callers never render
 * stale data for a new key. `load` may be an inline function; it is read from a
 * ref so it does not need to be memoized.
 */
export function useApiQuery<T>(
  key: string,
  load: (signal: AbortSignal) => Promise<T>,
): ApiQueryResult<T> {
  const [reloadCount, setReloadCount] = useState(0);
  const requestKey = `${key}::${reloadCount}`;
  const [stored, setStored] = useState<{
    key: string;
    state: ApiQueryState<T>;
  }>(() => ({ key: requestKey, state: loadingState<T>() }));
  const loadRef = useRef(load);

  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    loadRef.current(controller.signal).then(
      (data) => {
        if (active) {
          setStored({
            key: requestKey,
            state: { status: "success", data, error: null },
          });
        }
      },
      (error: unknown) => {
        if (
          !active ||
          controller.signal.aborted ||
          (error instanceof DOMException && error.name === "AbortError")
        ) {
          return;
        }

        setStored({
          key: requestKey,
          state: { status: "error", data: null, error },
        });
      },
    );

    return () => {
      active = false;
      controller.abort();
    };
  }, [requestKey]);

  const reload = useCallback(() => {
    setReloadCount((count) => count + 1);
  }, []);

  const mutate = useCallback(
    (updater: (data: T) => T) => {
      setStored((current) => {
        if (current.key !== requestKey || current.state.status !== "success") {
          return current;
        }

        return {
          key: current.key,
          state: {
            status: "success",
            data: updater(current.state.data),
            error: null,
          },
        };
      });
    },
    [requestKey],
  );

  const state = stored.key === requestKey ? stored.state : loadingState<T>();

  return { ...state, reload, mutate };
}
