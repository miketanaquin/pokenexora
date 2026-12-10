"use client";
import { useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LazyMotion, domAnimation, MotionConfig } from "motion/react";
import { ApiError } from "@/lib/api";
import { useArchive } from "@/lib/store";
export function Providers({ children }: { children: ReactNode }) {
  const theme = useArchive((s) => s.theme);
  const [query] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15 * 60 * 1000,
            gcTime: 30 * 60 * 1000,
            refetchOnWindowFocus: false,
            retry: (count, error) =>
              count < 1 &&
              (!(error instanceof ApiError) || error.status >= 500),
          },
        },
      }),
  );
  useEffect(() => {
    void Promise.resolve(useArchive.persist?.rehydrate()).finally(() =>
      useArchive.getState().ready(),
    );
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return (
    <QueryClientProvider client={query}>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation}>{children}</LazyMotion>
      </MotionConfig>
    </QueryClientProvider>
  );
}
