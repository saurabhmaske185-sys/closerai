export interface PerformanceMetrics {
  pageLoadTime?: number;
  apiLatency: Record<string, number[]>;
}

class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: PerformanceMetrics = {
    apiLatency: {},
  };

  private constructor() {
    this.initPageLoadTracking();
    this.initFetchTracking();
  }

  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  private initPageLoadTracking() {
    if (typeof window !== "undefined") {
      window.addEventListener("load", () => {
        setTimeout(() => {
          const navigationEntries = performance.getEntriesByType("navigation");
          if (navigationEntries.length > 0) {
            const navEntry = navigationEntries[0] as PerformanceNavigationTiming;
            this.metrics.pageLoadTime = navEntry.loadEventEnd - navEntry.startTime;
            this.logMetrics("Page Load", `${this.metrics.pageLoadTime.toFixed(2)}ms`);
          }
        }, 0);
      });
    }
  }

  private initFetchTracking() {
    if (typeof window !== "undefined" && window.fetch) {
      const originalFetch = window.fetch;
      try {
        Object.defineProperty(window, "fetch", {
          value: async (...args: Parameters<typeof fetch>) => {
            const start = performance.now();
            const urlObj = args[0];
            const url =
              typeof urlObj === "string"
                ? urlObj
                : urlObj instanceof Request
                ? urlObj.url
                : "unknown";

            try {
              const response = await originalFetch(...args);
              this.trackApiCall(url, start, response.status);
              return response;
            } catch (error) {
              this.trackApiCall(url, start, 500);
              throw error;
            }
          },
          configurable: true,
          writable: true,
        });
      } catch (e) {
        console.warn("[Perf] Could not override window.fetch");
      }
    }
  }

  public trackApiCall(endpoint: string, startTime: number, status?: number) {
    const latency = performance.now() - startTime;
    const key = status ? `[${status}] ${endpoint}` : endpoint;
    
    if (!this.metrics.apiLatency[key]) {
      this.metrics.apiLatency[key] = [];
    }
    this.metrics.apiLatency[key].push(latency);
    
    // Log in development to see the performance
    this.logMetrics("API Latency", `${latency.toFixed(2)}ms - ${key}`);
  }

  public getMetrics(): PerformanceMetrics {
    return this.metrics;
  }

  private logMetrics(label: string, value: string) {
    if (import.meta.env.DEV) {
      console.log(`%c[Perf] ${label}:`, "color: #10b981; font-weight: bold;", value);
    }
  }
}

export const perfMonitor = PerformanceMonitor.getInstance();

export const trackApi = async <T,>(
  endpoint: string,
  apiCall: () => Promise<T>
): Promise<T> => {
  const start = performance.now();
  try {
    const result = await apiCall();
    perfMonitor.trackApiCall(endpoint, start, 200);
    return result;
  } catch (error) {
    perfMonitor.trackApiCall(endpoint, start, 500);
    throw error;
  }
};
