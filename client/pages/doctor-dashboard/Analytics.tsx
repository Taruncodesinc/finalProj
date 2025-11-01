import { useState, useEffect } from "react";

interface Appointment {
  start: string;
  end: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
}

interface AnalyticsProps {
  doctorId: string;
}

export function Analytics({ doctorId }: AnalyticsProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayCount: 0,
    thisWeekCount: 0,
    thisMonthCount: 0,
    totalConfirmed: 0,
    totalPending: 0,
    totalCancelled: 0,
    totalCompleted: 0,
    avgDuration: 0,
  });

  useEffect(() => {
    fetchAndCalculateStats();
  }, [doctorId]);

  async function fetchAndCalculateStats() {
    setLoading(true);
    try {
      const res = await fetch(`/api/appointments?role=doctor&doctorId=${doctorId}`);
      const data = await res.json();

      if (Array.isArray(data)) {
        setAppointments(data);

        // Calculate stats
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

        const todayCount = data.filter((apt: any) => {
          const aptDate = new Date(apt.start);
          return aptDate >= today && aptDate < new Date(today.getTime() + 24 * 60 * 60 * 1000);
        }).length;

        const thisWeekCount = data.filter((apt: any) => {
          const aptDate = new Date(apt.start);
          return aptDate >= weekStart;
        }).length;

        const thisMonthCount = data.filter((apt: any) => {
          const aptDate = new Date(apt.start);
          return aptDate >= monthStart;
        }).length;

        const statusCounts = {
          confirmed: data.filter((apt: any) => apt.status === "confirmed").length,
          pending: data.filter((apt: any) => apt.status === "pending").length,
          cancelled: data.filter((apt: any) => apt.status === "cancelled").length,
          completed: data.filter((apt: any) => apt.status === "completed").length,
        };

        const avgDuration =
          data.length > 0
            ? Math.round(
                data.reduce((sum: number, apt: any) => {
                  const start = new Date(apt.start);
                  const end = new Date(apt.end);
                  return sum + (end.getTime() - start.getTime()) / (1000 * 60);
                }, 0) / data.length
              )
            : 0;

        setStats({
          todayCount,
          thisWeekCount,
          thisMonthCount,
          totalConfirmed: statusCounts.confirmed,
          totalPending: statusCounts.pending,
          totalCancelled: statusCounts.cancelled,
          totalCompleted: statusCounts.completed,
          avgDuration,
        });
      }
    } catch (e) {
      console.error("Failed to calculate stats");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="text-center text-muted-foreground py-8">Loading analytics...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border bg-blue-50 border-blue-200 p-4">
          <div className="text-sm text-blue-600 font-medium">Today's Appointments</div>
          <div className="text-3xl font-bold text-blue-900 mt-2">{stats.todayCount}</div>
        </div>
        <div className="rounded-lg border bg-purple-50 border-purple-200 p-4">
          <div className="text-sm text-purple-600 font-medium">This Week</div>
          <div className="text-3xl font-bold text-purple-900 mt-2">{stats.thisWeekCount}</div>
        </div>
        <div className="rounded-lg border bg-green-50 border-green-200 p-4">
          <div className="text-sm text-green-600 font-medium">This Month</div>
          <div className="text-3xl font-bold text-green-900 mt-2">{stats.thisMonthCount}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-lg border bg-card p-4">
          <div className="text-xs text-muted-foreground font-medium uppercase">Confirmed</div>
          <div className="text-2xl font-bold text-green-600 mt-1">{stats.totalConfirmed}</div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-xs text-muted-foreground font-medium uppercase">Pending</div>
          <div className="text-2xl font-bold text-yellow-600 mt-1">{stats.totalPending}</div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-xs text-muted-foreground font-medium uppercase">Completed</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">{stats.totalCompleted}</div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-xs text-muted-foreground font-medium uppercase">Cancelled</div>
          <div className="text-2xl font-bold text-red-600 mt-1">{stats.totalCancelled}</div>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-4">
        <div className="text-sm text-muted-foreground font-medium">Average Appointment Duration</div>
        <div className="text-2xl font-bold mt-2">{stats.avgDuration} minutes</div>
      </div>
    </div>
  );
}
