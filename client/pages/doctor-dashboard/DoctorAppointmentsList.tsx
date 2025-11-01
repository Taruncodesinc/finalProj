import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

interface Appointment {
  _id: string;
  patientId: string;
  reason?: string;
  start: string;
  end: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  priorityScore?: number;
}

interface Patient {
  _id: string;
  userId: string;
}

interface User {
  name: string;
  email: string;
  phone?: string;
}

interface DoctorAppointmentsListProps {
  doctorId: string;
  onRefresh?: () => void;
}

export function DoctorAppointmentsList({ doctorId, onRefresh }: DoctorAppointmentsListProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Map<string, User>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "confirmed" | "completed">("all");

  useEffect(() => {
    fetchAppointments();
  }, [doctorId]);

  async function fetchAppointments() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/appointments?role=doctor&doctorId=${doctorId}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setAppointments(data);
        // Fetch patient details for each appointment
        const patientIds = [...new Set(data.map((a: Appointment) => a.patientId))];
        const patientMap = new Map();

        for (const patientId of patientIds) {
          try {
            const patientRes = await fetch(`/api/patients/${patientId}`);
            if (patientRes.ok) {
              const patient = await patientRes.json();
              // Get user details
              try {
                const userRes = await fetch(`/api/users/${patient.userId}`);
                if (userRes.ok) {
                  const user = await userRes.json();
                  patientMap.set(patientId, user);
                }
              } catch (e) {
                console.error(`Failed to fetch user for patient ${patientId}`);
              }
            }
          } catch (e) {
            console.error(`Failed to fetch patient ${patientId}`);
          }
        }
        setPatients(patientMap);
      } else {
        setError("Failed to load appointments");
      }
    } catch (e) {
      setError("Error loading appointments");
    } finally {
      setLoading(false);
    }
  }

  const filteredAppointments = filter === "all"
    ? appointments
    : appointments.filter((a) => a.status === filter);

  const sortedAppointments = [...filteredAppointments].sort(
    (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()
  );

  const handleStatusChange = async (appointmentId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchAppointments();
        onRefresh?.();
      }
    } catch (e) {
      console.error("Failed to update appointment");
    }
  };

  const handleConfirm = async (appointmentId: string) => {
    try {
      const res = await fetch(`/api/appointments/${appointmentId}/confirm`, {
        method: "POST",
      });
      if (res.ok) {
        fetchAppointments();
        onRefresh?.();
      }
    } catch (e) {
      console.error("Failed to confirm appointment");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "text-green-600 bg-green-50";
      case "pending":
        return "text-yellow-600 bg-yellow-50";
      case "completed":
        return "text-blue-600 bg-blue-50";
      case "cancelled":
        return "text-gray-600 bg-gray-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-semibold mb-4">Your Appointments</h2>

      <div className="flex gap-2 mb-6 flex-wrap">
        {(["all", "pending", "confirmed", "completed"] as const).map((f) => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(f)}
            className="capitalize"
          >
            {f}
          </Button>
        ))}
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center text-muted-foreground py-8">Loading appointments...</div>
      ) : sortedAppointments.length === 0 ? (
        <div className="text-center text-muted-foreground py-8">
          {filter === "all" ? "No appointments scheduled" : `No ${filter} appointments`}
        </div>
      ) : (
        <div className="space-y-3">
          {sortedAppointments.map((apt) => {
            const patient = patients.get(apt.patientId);
            const startDate = new Date(apt.start);
            const endDate = new Date(apt.end);
            const isPast = startDate < new Date();

            return (
              <div key={apt._id} className="rounded-md border bg-background p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-medium">{apt.reason || "Consultation"}</div>
                    {patient && (
                      <div className="text-sm text-muted-foreground">
                        Patient: {patient.name}
                      </div>
                    )}
                    {patient?.phone && (
                      <div className="text-xs text-muted-foreground">📞 {patient.phone}</div>
                    )}
                    {patient?.email && (
                      <div className="text-xs text-muted-foreground break-all">✉️ {patient.email}</div>
                    )}
                  </div>
                  <div className={`text-xs font-medium px-2 py-1 rounded ${getStatusColor(apt.status)}`}>
                    {apt.status}
                  </div>
                </div>

                <div className="text-sm text-muted-foreground mb-3">
                  <div>📅 {startDate.toLocaleDateString()}</div>
                  <div>
                    ⏰ {startDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - {endDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                  {apt.priorityScore && (
                    <div>🎯 Priority Score: {apt.priorityScore}</div>
                  )}
                </div>

                {!isPast && apt.status !== "cancelled" && (
                  <div className="flex gap-2 flex-wrap">
                    {apt.status === "pending" && (
                      <Button size="sm" onClick={() => handleConfirm(apt._id)}>
                        Confirm
                      </Button>
                    )}
                    {apt.status !== "completed" && (
                      <Button size="sm" variant="outline" onClick={() => handleStatusChange(apt._id, "completed")}>
                        Mark Complete
                      </Button>
                    )}
                    <Button size="sm" variant="destructive" onClick={() => handleStatusChange(apt._id, "cancelled")}>
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
