import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Availability {
  dayOfWeek: number;
  start: string;
  end: string;
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface AvailabilityManagerProps {
  doctorId: string;
  onSuccess?: () => void;
}

export function AvailabilityManager({ doctorId, onSuccess }: AvailabilityManagerProps) {
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchAvailability();
  }, [doctorId]);

  async function fetchAvailability() {
    setLoading(true);
    setError("");
    try {
      // Note: There's no specific fetch endpoint for availability, so we initialize with defaults
      const defaultAvailability: Availability[] = DAYS.map((_, index) => ({
        dayOfWeek: index,
        start: "09:00",
        end: "17:00",
      }));
      setAvailability(defaultAvailability);
    } catch (e) {
      setError("Error loading availability");
    } finally {
      setLoading(false);
    }
  }

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`/api/doctors/${doctorId}/availability`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availability }),
      });

      if (res.ok) {
        setSuccess("Availability updated successfully");
        onSuccess?.();
        setTimeout(() => setSuccess(""), 3000);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to save availability");
      }
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e);
      setError(`Error: ${errorMsg}`);
    } finally {
      setSaving(false);
    }
  };

  const updateAvailability = (dayOfWeek: number, field: "start" | "end", value: string) => {
    setAvailability((prev) => {
      const updated = [...prev];
      const index = updated.findIndex((a) => a.dayOfWeek === dayOfWeek);
      if (index !== -1) {
        updated[index] = { ...updated[index], [field]: value };
      }
      return updated;
    });
  };

  if (loading) {
    return <div className="text-center text-muted-foreground py-8">Loading availability...</div>;
  }

  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-semibold mb-4">Set Your Availability</h2>

      {error && (
        <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-md bg-green-50 border border-green-200 p-3 text-sm text-green-800 mb-4">
          {success}
        </div>
      )}

      <div className="space-y-3 mb-4">
        {availability.map((slot) => (
          <div key={slot.dayOfWeek} className="flex items-center gap-4 p-3 rounded-md border bg-background">
            <div className="w-24 font-medium text-sm">{DAYS[slot.dayOfWeek]}</div>
            <div className="flex gap-2 flex-1">
              <div className="flex items-center gap-1">
                <label className="text-xs text-muted-foreground">From:</label>
                <Input
                  type="time"
                  value={slot.start}
                  onChange={(e) => updateAvailability(slot.dayOfWeek, "start", e.target.value)}
                  className="w-24"
                />
              </div>
              <div className="flex items-center gap-1">
                <label className="text-xs text-muted-foreground">To:</label>
                <Input
                  type="time"
                  value={slot.end}
                  onChange={(e) => updateAvailability(slot.dayOfWeek, "end", e.target.value)}
                  className="w-24"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving ? "Saving..." : "Save Availability"}
      </Button>
    </div>
  );
}
