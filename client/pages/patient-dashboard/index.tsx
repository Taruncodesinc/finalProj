import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { DoctorSearch } from "./DoctorSearch";
import { BookingForm } from "./BookingForm";
import { AppointmentsList } from "./AppointmentsList";
import { ProfileSettings } from "./ProfileSettings";

interface Doctor {
  _id: string;
  userId: string;
  specialization: string;
  clinic: string;
  location?: string;
  experienceYears?: number;
  ratings?: number;
}

export function PatientDashboard() {
  const { user, logout } = useAuth();
  const [patientId, setPatientId] = useState<string | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [activeTab, setActiveTab] = useState<"appointments" | "search" | "profile">("appointments");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!user) return;
    // Fetch patient record by user id
    fetch(`/api/patients/by-user/${user.id}`)
      .then((r) => {
        if (r.ok) return r.json();
        throw new Error("Patient not found");
      })
      .then((patient) => {
        setPatientId(patient._id);
      })
      .catch((err) => {
        console.error("Failed to fetch patient:", err);
      });
  }, [user]);

  const handleBookingSuccess = () => {
    setSelectedDoctor(null);
    setActiveTab("appointments");
    setRefreshKey((k) => k + 1);
  };

  return (
    <AppLayout>
      <section className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Patient Dashboard</h1>
            <p className="text-muted-foreground mt-2">Manage your appointments and health information</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Welcome, {user?.name}!</div>
            <div className="mt-2">
              <Button variant="outline" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          {(["appointments", "search", "profile"] as const).map((tab) => (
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
              {tab === "search" && "🔍 Find Doctor"}
              {tab === "profile" && "⚙️ Settings"}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {activeTab === "appointments" && patientId && (
              <AppointmentsList key={refreshKey} patientId={patientId} />
            )}

            {activeTab === "search" && (
              <div className="space-y-6">
                <DoctorSearch onSelectDoctor={setSelectedDoctor} />
                {selectedDoctor && patientId && (
                  <BookingForm
                    doctor={selectedDoctor}
                    patientId={patientId}
                    onSuccess={handleBookingSuccess}
                    onCancel={() => setSelectedDoctor(null)}
                  />
                )}
              </div>
            )}

            {activeTab === "profile" && user && (
              <ProfileSettings userId={user.id} onUpdate={() => setRefreshKey((k) => k + 1)} />
            )}
          </div>

          {/* Sidebar Summary */}
          <div className="space-y-4">
            <div className="rounded-lg border bg-card p-4 shadow-sm">
              <h3 className="font-semibold mb-3">Quick Info</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Name:</span>
                  <div className="font-medium">{user?.name}</div>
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

            <div className="rounded-lg border bg-blue-50 border-blue-200 p-4">
              <h3 className="font-semibold text-blue-900 mb-2">💡 Tips</h3>
              <ul className="text-xs text-blue-800 space-y-1">
                <li>• Book appointments in advance for better availability</li>
                <li>• Check your email for appointment confirmations</li>
                <li>• Update your profile with current contact info</li>
                <li>• Cancel appointments 24 hours in advance if needed</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}

export default PatientDashboard;
