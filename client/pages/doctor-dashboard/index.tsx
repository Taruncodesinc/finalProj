import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { AvailabilityManager } from "./AvailabilityManager";
import { DoctorAppointmentsList } from "./DoctorAppointmentsList";
import { Analytics } from "./Analytics";

export function DoctorDashboard() {
  const { user, logout } = useAuth();
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"appointments" | "availability" | "analytics">("appointments");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!user) return;
    // Fetch doctor record for this user
    fetch(`/api/doctors/by-user/${user.id}`)
      .then((r) => {
        if (r.ok) return r.json();
        throw new Error("Doctor not found");
      })
      .then((doc) => {
        setDoctorId(doc._id);
      })
      .catch((err) => {
        console.error("Failed to fetch doctor:", err);
      });
  }, [user]);

  const handleAvailabilitySuccess = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <AppLayout>
      <section className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Doctor Dashboard</h1>
            <p className="text-muted-foreground mt-2">Manage your appointments, availability, and analytics</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Welcome, Dr. {user?.name}!</div>
            <div className="mt-2">
              <Button variant="outline" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b flex-wrap">
          {(["appointments", "availability", "analytics"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium transition-colors capitalize ${
                activeTab === tab
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "appointments" && "📅 Appointments"}
              {tab === "availability" && "⏰ Availability"}
              {tab === "analytics" && "📊 Analytics"}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {activeTab === "appointments" && doctorId && (
              <DoctorAppointmentsList key={refreshKey} doctorId={doctorId} />
            )}

            {activeTab === "availability" && doctorId && (
              <AvailabilityManager key={refreshKey} doctorId={doctorId} onSuccess={handleAvailabilitySuccess} />
            )}

            {activeTab === "analytics" && doctorId && (
              <Analytics key={refreshKey} doctorId={doctorId} />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="rounded-lg border bg-card p-4 shadow-sm">
              <h3 className="font-semibold mb-3">Doctor Info</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Name:</span>
                  <div className="font-medium">Dr. {user?.name}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Email:</span>
                  <div className="font-medium text-xs break-all">{user?.email}</div>
                </div>
                {user?.phone && (
                  <div>
                    <span className="text-muted-foreground">Phone:</span>
                    <div className="font-medium">{user.phone}</div>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-lg border bg-orange-50 border-orange-200 p-4">
              <h3 className="font-semibold text-orange-900 mb-2">⚡ Quick Actions</h3>
              <ul className="text-xs text-orange-800 space-y-1">
                <li>• Set your availability regularly</li>
                <li>• Confirm pending appointments</li>
                <li>• Mark completed appointments</li>
                <li>• Review patient details</li>
                <li>• Check your analytics</li>
              </ul>
            </div>

            <div className="rounded-lg border bg-blue-50 border-blue-200 p-4">
              <h3 className="font-semibold text-blue-900 mb-2">💡 Tips</h3>
              <ul className="text-xs text-blue-800 space-y-1">
                <li>• Update availability weekly</li>
                <li>• Respond to appointments promptly</li>
                <li>• Keep patient info up to date</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}

export default DoctorDashboard;
