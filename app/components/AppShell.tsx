"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthUser, getMe, getStoredToken, getStoredUser } from "@/services/auth";
import Navbar from "./Navbar";
import { RefreshCw } from "lucide-react";

const SUPERADMIN_ONLY_ROUTES = ["/users", "/logs"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);

  const isAuthPage = pathname === "/login";
  const isPortalPage = pathname.startsWith("/portal");

  useEffect(() => {
    let active = true;

    const verify = async () => {
      if (isAuthPage) {
        if (active) setChecking(false);
        return;
      }

      const token = getStoredToken();
      if (!token) {
        if (active) {
          setUser(null);
          setChecking(false);
        }
        router.replace("/login");
        return;
      }

      const cached = getStoredUser();
      if (cached && active) {
        setUser(cached);
        setChecking(false);

        if (cached.role === "user" && !isPortalPage) {
          router.replace("/portal");
          return;
        }
        if (
          cached.role === "admin" &&
          SUPERADMIN_ONLY_ROUTES.some((r) => pathname.startsWith(r))
        ) {
          router.replace("/");
          return;
        }
        return;
      }

      try {
        const freshUser = await getMe();
        if (!active) return;
        setUser(freshUser);

        if (freshUser.role === "user" && !isPortalPage) {
          router.replace("/portal");
          return;
        }
        if (
          freshUser.role === "admin" &&
          SUPERADMIN_ONLY_ROUTES.some((r) => pathname.startsWith(r))
        ) {
          router.replace("/");
          return;
        }
      } catch {
        if (!active) return;
        setUser(null);
        router.replace("/login");
      } finally {
        if (active) setChecking(false);
      }
    };

    verify();
    return () => {
      active = false;
    };
  }, [pathname, isAuthPage, isPortalPage, router]);

  if (isAuthPage || isPortalPage) {
    return <main className="min-h-screen w-full">{children}</main>;
  }

  if (checking && !user) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="animate-spin text-blue-500" size={36} />
          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-[0.4em]">
            Verifying_Clearance...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full">
      <Navbar user={user} />
      <main className="flex-1 md:ml-72 pt-16 md:pt-0">{children}</main>
    </div>
  );
}
