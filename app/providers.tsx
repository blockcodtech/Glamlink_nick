"use client";

import { Provider } from "react-redux";
import { store } from "../store/store";
import { AuthProvider } from "@/lib/auth/components/AuthProvider";
import PageVisibilitySync from "@/lib/components/PageVisibilitySync";
import GoogleAnalytics from "@/lib/components/GoogleAnalytics";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthProvider>
        <PageVisibilitySync />
        <GoogleAnalytics />
        {children}
      </AuthProvider>
    </Provider>
  );
} 