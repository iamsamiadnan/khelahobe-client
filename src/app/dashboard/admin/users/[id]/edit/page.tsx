"use client";

import { useParams } from "next/navigation";
import { LoadRecord } from "@/components/load-record";
import { PageTitle } from "@/components/page-title";
import { useSession } from "@/components/session";
import { UserForm } from "@/components/user-form";
import type { User } from "@/lib/api";

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  const { data: me } = useSession();

  return (
    <div className="space-y-6">
      <PageTitle>Edit user</PageTitle>
      <LoadRecord<User>
        path={`/users/${id}`}
        notFound="User not found"
        back={{ href: "/dashboard/admin/users", label: "Back to users" }}
        // Admins cannot change their own account
        allowed={(user) => user.id !== me?.id}
      >
        {(user) => <UserForm user={user} />}
      </LoadRecord>
    </div>
  );
}
