import { PageTitle } from "@/components/page-title";
import { UserForm } from "@/components/user-form";

export default function NewUserPage() {
  return (
    <div className="space-y-6">
      <PageTitle>Add user</PageTitle>
      <UserForm />
    </div>
  );
}
