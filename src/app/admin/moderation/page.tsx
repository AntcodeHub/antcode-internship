"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, XCircle, ScrollText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { adminFetch } from "@/lib/admin-fetch";
import { AuditLogEntry, ModerationReport, ReportType } from "@/types";
import { collection, getDocs, orderBy, query, limit } from "firebase/firestore";
import { db } from "@/lib/firestore";

const REPORT_TYPES: ReportType[] = [
  "fake_profile",
  "spam_internship",
  "abusive_user",
  "fraud",
  "other",
];

export default function ModerationPage() {
  const [newReport, setNewReport] = useState({
    type: "spam_internship" as ReportType,
    targetType: "internship" as ModerationReport["targetType"],
    targetId: "",
    reason: "",
  });

  const queryClient = useQueryClient();

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: async () => {
      const res = await adminFetch("/api/admin/reports");
      if (!res.ok) throw new Error("Failed to load");
      const json = await res.json();
      return json.reports as ModerationReport[];
    },
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ["admin-audit-logs"],
    queryFn: async () => {
      const q = query(collection(db, "audit_logs"), orderBy("createdAt", "desc"), limit(30));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() } as AuditLogEntry));
    },
  });

  const updateReport = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await adminFetch(`/api/admin/reports/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Update failed");
    },
    onSuccess: () => {
      toast.success("Report updated");
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
    },
  });

  const createReport = useMutation({
    mutationFn: async () => {
      const res = await adminFetch("/api/admin/reports", {
        method: "POST",
        body: JSON.stringify({ ...newReport, status: "open" }),
      });
      if (!res.ok) throw new Error("Create failed");
    },
    onSuccess: () => {
      toast.success("Report filed");
      setNewReport({ ...newReport, targetId: "", reason: "" });
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
    },
  });

  const openCount = reports.filter((r) => r.status === "open").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Moderation & Security</h1>
        <p className="text-muted-foreground">Reports, fraud flags, and audit trail</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="glass-card border-white/5 lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-white text-base">File report</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Type</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {REPORT_TYPES.map((t) => (
                  <Button
                    key={t}
                    size="sm"
                    variant={newReport.type === t ? "default" : "outline"}
                    onClick={() => setNewReport({ ...newReport, type: t })}
                  >
                    {t.replace("_", " ")}
                  </Button>
                ))}
              </div>
            </div>
            <Input
              placeholder="Target ID"
              value={newReport.targetId}
              onChange={(e) => setNewReport({ ...newReport, targetId: e.target.value })}
              className="bg-white/5 border-white/10"
            />
            <Textarea
              placeholder="Reason"
              value={newReport.reason}
              onChange={(e) => setNewReport({ ...newReport, reason: e.target.value })}
              className="bg-white/5 border-white/10"
            />
            <Button className="w-full bg-primary" onClick={() => createReport.mutate()}>
              Submit report
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/5 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Open reports ({openCount})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[400px] overflow-y-auto">
            {isLoading ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : reports.length === 0 ? (
              <p className="text-muted-foreground">No reports</p>
            ) : (
              reports.map((r) => (
                <div key={r.id} className="p-3 rounded-lg bg-white/5 flex justify-between gap-2">
                  <div>
                    <p className="text-white font-medium capitalize">{r.type.replace("_", " ")}</p>
                    <p className="text-xs text-muted-foreground">
                      {r.targetType} · {r.targetId?.slice(0, 12)}…
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">{r.reason}</p>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <span
                      className={cn(
                        "text-xs px-2 py-1 rounded-full text-center",
                        r.status === "open" ? "bg-yellow-500/20 text-yellow-500" : "bg-green-500/20 text-green-500"
                      )}
                    >
                      {r.status}
                    </span>
                    {r.status === "open" && (
                      <>
                        <Button size="sm" variant="ghost" onClick={() => updateReport.mutate({ id: r.id, status: "resolved" })}>
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => updateReport.mutate({ id: r.id, status: "dismissed" })}>
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card border-white/5">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <ScrollText className="h-5 w-5" /> Audit log (recent admin actions)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 max-h-64 overflow-y-auto">
          {auditLogs.map((log) => (
            <div key={log.id} className="text-sm p-2 bg-white/5 rounded flex justify-between">
              <span className="text-white">{log.action}</span>
              <span className="text-muted-foreground">
                {log.adminEmail} · {log.targetType}/{log.targetId?.slice(0, 8)}
              </span>
            </div>
          ))}
          {auditLogs.length === 0 && <p className="text-muted-foreground text-sm">No audit entries yet</p>}
        </CardContent>
      </Card>
    </div>
  );
}
