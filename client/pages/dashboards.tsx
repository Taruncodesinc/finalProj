import { useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";

export function AdminDashboard() {
  const { user, logout } = useAuth();
  return (
    <AppLayout>
      <section className="container py-12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-2">Manage users, clinics, and audit logs. Detailed UI coming next.</p>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Signed in as {user?.name}</div>
            <div className="mt-2"><Button variant="outline" onClick={logout}>Logout</Button></div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}
