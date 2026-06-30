import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type Lead = Record<string, any>;

export default function AdminLeads() {
  const [password, setPassword] = useState("");
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Lead | null>(null);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-leads", {
        body: { password },
      });
      if (error || (data as any)?.error) {
        toast.error((data as any)?.error || error?.message || "Login failed");
        return;
      }
      setLeads((data as any).leads || []);
      sessionStorage.setItem("admin_pwd", password);
    } finally {
      setLoading(false);
    }
  };

  if (!leads) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <form onSubmit={login} className="w-full max-w-sm space-y-4 border rounded-lg p-6 bg-card">
          <h1 className="text-2xl font-bold">Admin Login</h1>
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
          <Button type="submit" disabled={loading || !password} className="w-full">
            {loading ? "Loading..." : "Sign in"}
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Leads ({leads.length})</h1>
          <Button
            variant="outline"
            onClick={() => {
              setLeads(null);
              setPassword("");
              sessionStorage.removeItem("admin_pwd");
            }}
          >
            Logout
          </Button>
        </div>

        <div className="border rounded-lg overflow-x-auto bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr className="text-left">
                <th className="p-3">Created</th>
                <th className="p-3">Status</th>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Product</th>
                <th className="p-3">Amount</th>
                <th className="p-3">App ID</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} className="border-t hover:bg-muted/50">
                  <td className="p-3 whitespace-nowrap">{new Date(l.created_at).toLocaleString()}</td>
                  <td className="p-3">{l.status}</td>
                  <td className="p-3">{[l.first_name, l.last_name].filter(Boolean).join(" ")}</td>
                  <td className="p-3">{l.email}</td>
                  <td className="p-3">{l.phone}</td>
                  <td className="p-3">{l.product}</td>
                  <td className="p-3">{l.amount}</td>
                  <td className="p-3 font-mono text-xs">{l.application_id}</td>
                  <td className="p-3">
                    <Button size="sm" variant="ghost" onClick={() => setSelected(l)}>
                      View
                    </Button>
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-muted-foreground">
                    No leads yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {selected && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            onClick={() => setSelected(null)}
          >
            <div
              className="bg-card border rounded-lg max-w-2xl w-full max-h-[80vh] overflow-auto p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Lead Details</h2>
                <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
                  Close
                </Button>
              </div>
              <pre className="text-xs bg-muted p-4 rounded overflow-auto whitespace-pre-wrap break-all">
                {JSON.stringify(selected, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
