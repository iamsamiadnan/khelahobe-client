"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "@/components/session";
import { Skeleton } from "@/components/skeleton";
import { dashboardPath } from "@/lib/routes";

export default function HomePage() {
  const { data: user, loading } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!loading) router.replace(user ? dashboardPath(user.role) : "/login");
  }, [loading, user, router]);

  return (
    <div className="page-container">
      <Skeleton />
    </div>
  );
}
