import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"request" | "reset">("request");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function requestReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch('/api/auth/forgot', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ email }) });
      const data = await res.json();
      if(res.ok) {
        setStep('reset');
        setSuccess('Reset code sent to your email. Check your inbox (and spam folder).');
      } else {
        if (typeof data.error === 'string') {
          setError(data.error);
        } else if (data.error?.fieldErrors) {
          const firstError = Object.values(data.error.fieldErrors)[0]?.[0];
          setError(firstError || 'Failed to send reset code');
        } else {
          setError('Failed to send reset code');
        }
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(`Error: ${errorMsg}`);
    } finally {
      setIsLoading(false);
    }
  }

  async function doReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch('/api/auth/reset', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ email, code, newPassword }) });
      const data = await res.json();
      if(res.ok) {
        setSuccess('Password reset successfully. Redirecting to login...');
        setTimeout(() => window.location.href = '/auth/login', 2000);
      } else {
        if (typeof data.error === 'string') {
          setError(data.error);
        } else if (data.error?.fieldErrors) {
          const firstError = Object.values(data.error.fieldErrors)[0]?.[0];
          setError(firstError || 'Failed to reset password');
        } else {
          setError('Failed to reset password');
        }
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(`Error: ${errorMsg}`);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AppLayout>
      <section className="container py-16">
        <div className="mx-auto max-w-md rounded-xl border bg-card p-6 shadow-sm">
          <h1 className="text-2xl font-bold">Forgot password</h1>
          <p className="text-sm text-muted-foreground mt-2">Enter your account email to receive a reset code.</p>
          {step === 'request' ? (
            <form onSubmit={requestReset} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}
              {success && (
                <div className="rounded-md bg-green-50 border border-green-200 p-3 text-sm text-green-800">
                  {success}
                </div>
              )}
              <label className="block text-sm font-medium">Email</label>
              <input className="w-full rounded-md border bg-background px-3 py-2" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required />
              <div className="flex justify-end"><Button type="submit" disabled={isLoading}>{isLoading ? "Sending..." : "Send code"}</Button></div>
            </form>
          ) : (
            <form onSubmit={doReset} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}
              {success && (
                <div className="rounded-md bg-green-50 border border-green-200 p-3 text-sm text-green-800">
                  {success}
                </div>
              )}
              <label className="block text-sm font-medium">Verification Code</label>
              <input className="w-full rounded-md border bg-background px-3 py-2" value={code} onChange={e=>setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" maxLength={6} required />
              <label className="block text-sm font-medium">New password</label>
              <input type="password" className="w-full rounded-md border bg-background px-3 py-2" value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="••••••••" minLength={6} required />
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => { setStep('request'); setError(''); setSuccess(''); }}>Back</Button>
                <Button type="submit" className="flex-1" disabled={isLoading}>{isLoading ? "Resetting..." : "Reset password"}</Button>
              </div>
            </form>
          )}
        </div>
      </section>
    </AppLayout>
  );
}
