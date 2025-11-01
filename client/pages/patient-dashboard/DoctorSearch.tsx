import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Doctor {
  _id: string;
  userId: string;
  specialization: string;
  clinic: string;
  location?: string;
  experienceYears?: number;
  ratings?: number;
}

interface DoctorSearchProps {
  onSelectDoctor: (doctor: Doctor) => void;
}

export function DoctorSearch({ onSelectDoctor }: DoctorSearchProps) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    fetchDoctors();
  }, []);

  async function fetchDoctors() {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (specialization) params.append("specialization", specialization);
      if (location) params.append("location", location);
      
      const res = await fetch(`/api/doctors?${params.toString()}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setDoctors(data);
        setFilteredDoctors(data);
      } else {
        setError("Failed to load doctors");
      }
    } catch (e) {
      setError("Error loading doctors");
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDoctors();
  };

  const handleReset = () => {
    setSpecialization("");
    setLocation("");
    setFilteredDoctors(doctors);
  };

  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-semibold mb-4">Find a Doctor</h2>
      
      <form onSubmit={handleSearch} className="space-y-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Specialization</label>
            <Input
              placeholder="e.g., Cardiologist"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Location</label>
            <Input
              placeholder="e.g., Mumbai"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>{loading ? "Searching..." : "Search"}</Button>
          <Button type="button" variant="outline" onClick={handleReset}>Reset</Button>
        </div>
      </form>

      {error && (
        <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive mb-4">
          {error}
        </div>
      )}

      {filteredDoctors.length === 0 ? (
        <div className="text-center text-muted-foreground py-8">
          {loading ? "Loading doctors..." : "No doctors found"}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDoctors.map((doctor) => (
            <div key={doctor._id} className="rounded-md border bg-background p-4 flex items-center justify-between hover:bg-secondary/50">
              <div>
                <div className="font-medium">{doctor.specialization}</div>
                <div className="text-sm text-muted-foreground">{doctor.clinic}</div>
                {doctor.location && <div className="text-xs text-muted-foreground">{doctor.location}</div>}
                {doctor.experienceYears && <div className="text-xs text-muted-foreground">{doctor.experienceYears} years exp</div>}
                {doctor.ratings && <div className="text-xs text-yellow-600">★ {doctor.ratings}</div>}
              </div>
              <Button size="sm" onClick={() => onSelectDoctor(doctor)}>Select</Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
