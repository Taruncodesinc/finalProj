import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  preferences?: {
    theme?: "light" | "dark";
    notifications?: boolean;
  };
}

interface ProfileSettingsProps {
  userId: string;
  onUpdate?: () => void;
}

export function ProfileSettings({ userId, onUpdate }: ProfileSettingsProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    notifications: true,
  });

  useEffect(() => {
    fetchUser();
  }, [userId]);

  async function fetchUser() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/users/${userId}`);
      const data = await res.json();
      if (res.ok && data) {
        setUser(data);
        setFormData({
          name: data.name,
          phone: data.phone || "",
          notifications: data.preferences?.notifications ?? true,
        });
      } else {
        setError("Failed to load profile");
      }
    } catch (e) {
      setError("Error loading profile");
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          preferences: {
            ...user?.preferences,
            notifications: formData.notifications,
          },
        }),
      });

      if (res.ok) {
        const updated = await res.json();
        setUser(updated);
        setSuccess("Profile updated successfully");
        onUpdate?.();
        setTimeout(() => setSuccess(""), 3000);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to update profile");
      }
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e);
      setError(`Error: ${errorMsg}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Profile Settings</h2>
        <div className="text-center text-muted-foreground py-8">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Profile Settings</h2>
        <div className="text-center text-muted-foreground py-8">Failed to load profile</div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-semibold mb-4">Profile Settings</h2>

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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <Input value={user.email} disabled className="bg-muted" />
          <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Full Name</label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Your name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <Input
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="+91-98XXXXXXXX"
            type="tel"
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <input
            type="checkbox"
            id="notifications"
            checked={formData.notifications}
            onChange={(e) => setFormData({ ...formData, notifications: e.target.checked })}
            className="rounded border-gray-300"
          />
          <label htmlFor="notifications" className="text-sm font-medium cursor-pointer">
            Enable email notifications
          </label>
        </div>

        <div className="flex gap-2 pt-4">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
          <Button type="button" variant="outline" onClick={fetchUser}>
            Reset
          </Button>
        </div>
      </form>
    </div>
  );
}
