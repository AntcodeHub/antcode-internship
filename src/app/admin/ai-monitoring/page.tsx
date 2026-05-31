"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Brain, Flag, Sliders } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { adminFetch } from "@/lib/admin-fetch";
import { AIMatchLog } from "@/types";

export default function AIMonitoringPage() {
  const queryClient = useQueryClient();
  const [weights, setWeights] = useState({
    complementarySkills: 40,
    sharedSkills: 30,
    readinessScore: 20,
    regionMatch: 10,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-ai-logs"],
    queryFn: async () => {
      const res = await adminFetch("/api/admin/ai-logs");
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      setWeights(json.weights);
      return json as { logs: AIMatchLog[]; aiMatchingEnabled: boolean };
    },
  });

  const saveWeights = useMutation({
    mutationFn: async () => {
      const res = await adminFetch("/api/admin/ai-logs", {
        method: "PATCH",
        body: JSON.stringify({ aiMatchingWeights: weights }),
      });
      if (!res.ok) throw new Error("Save failed");
    },
    onSuccess: () => toast.success("AI weights updated"),
  });

  const flagMatch = useMutation({
    mutationFn: async ({ logId, flagged }: { logId: string; flagged: boolean }) => {
      await adminFetch("/api/admin/ai-logs", {
        method: "PATCH",
        body: JSON.stringify({ logId, flaggedIncorrect: flagged }),
      });
    },
    onSuccess: () => {
      toast.success("Match flagged");
      queryClient.invalidateQueries({ queryKey: ["admin-ai-logs"] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">AI System Monitoring</h1>
        <p className="text-muted-foreground">Match logs, weight tuning, and incorrect match flags</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Sliders className="h-5 w-5" /> Matching algorithm weights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(["complementarySkills", "sharedSkills", "readinessScore", "regionMatch"] as const).map((key) => (
              <div key={key}>
                <Label className="capitalize">{key.replace(/([A-Z])/g, " $1")}</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={weights[key]}
                  onChange={(e) => setWeights({ ...weights, [key]: Number(e.target.value) })}
                  className="mt-1 bg-white/5 border-white/10"
                />
              </div>
            ))}
            <Button className="w-full bg-primary" onClick={() => saveWeights.mutate()}>
              Save weights
            </Button>
            <p className="text-xs text-muted-foreground">
              Retrain triggers (future ML pipeline) will use flagged matches from logs below.
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Brain className="h-5 w-5" /> Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-white">
              AI matching:{" "}
              <span className={data?.aiMatchingEnabled ? "text-green-500" : "text-red-500"}>
                {data?.aiMatchingEnabled ? "ON" : "OFF"}
              </span>
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Toggle globally in Settings → Feature flags
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card border-white/5">
        <CardHeader>
          <CardTitle className="text-white">Recommendation logs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 max-h-96 overflow-y-auto">
          {isLoading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : (
            data?.logs?.map((log) => (
              <div
                key={log.id}
                className={cn(
                  "p-3 rounded-lg flex justify-between items-start",
                  log.flaggedIncorrect ? "bg-red-500/10 border border-red-500/20" : "bg-white/5"
                )}
              >
                <div>
                  <p className="text-white text-sm">Skills: {(log.skills || []).join(", ") || "—"}</p>
                  <p className="text-xs text-muted-foreground">
                    {log.matchCount} matches · top {log.topMatchIds?.length || 0} returned
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => flagMatch.mutate({ logId: log.id, flagged: !log.flaggedIncorrect })}
                >
                  <Flag className={cn("h-4 w-4", log.flaggedIncorrect && "text-red-500 fill-red-500")} />
                </Button>
              </div>
            ))
          )}
          {!isLoading && !data?.logs?.length && (
            <p className="text-muted-foreground text-sm">No match requests logged yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
