import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Doctor {
  _id: string;
  specialization: string;
  clinic: string;
}

interface BookingFormProps {
  doctor: Doctor | null;
  patientId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function BookingForm({ doctor, patientId, onSuccess, onCancel }: BookingFormProps) {
  const [reason, setReason] = useState("");
  const [urgency, setUrgency] = useState("3");
  const [durationMinutes, setDurationMinutes] = useState("30");
  const [desiredDate, setDesiredDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctor) return;

    setLoading(true);
    setError("");

    try {
      let desiredStart;
      if (desiredDate) {
        const [date, time] = desiredDate.split("T");
        desiredStart = new Date(`${date}T${time || "10:00"}`).toISOString();
      }

      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          doctorId: doctor._id,
          durationMinutes: parseInt(durationMinutes),
          desiredStart,
          urgency: parseInt(urgency),
          reason,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setReason("");
        setUrgency("3");
        setDurationMinutes("30");
        setDesiredDate("");
        onSuccess();
      } else {
        setError(data.error || "Failed to book appointment");
      }
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e);
      setError(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  if (!doctor) return null;

  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold">Book Appointment</h2>
          <p className="text-sm text-muted-foreground">with {doctor.specialization} at {doctor.clinic}</p>
        </div>
        <Button type="button" variant="ghost" onClick={onCancel}>✕</Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Reason for visit</label>
          <Input
            placeholder="e.g., General checkup"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Urgency</label>
            <select
              className="w-full rounded-md border bg-background px-3 py-2 outline-none focus:ring-2 focus:ring-ring"
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
            >
              <option value="1">Low</option>
              <option value="2">Moderate</option>
              <option value="3">Normal</option>
              <option value="4">High</option>
              <option value="5">Emergency</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Duration (minutes)</label>
            <Input
              type="number"
              min="5"
              step="5"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Preferred date and time (optional)</label>
          <Input
            type="datetime-local"
            value={desiredDate}
            onChange={(e) => setDesiredDate(e.target.value)}
          />
        </div>

        <div className="flex gap-2 pt-4">
          <Button type="submit" disabled={loading} className="flex-1">
            {loading ? "Booking..." : "Confirm Booking"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
