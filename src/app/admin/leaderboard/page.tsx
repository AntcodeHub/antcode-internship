"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trophy, RefreshCw, AlertTriangle, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { adminFetch } from "@/lib/admin-fetch";

export default function LeaderboardManagementPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-leaderboard"],
    queryFn: async () => {
      const res = await adminFetch("/api/admin/leaderboard");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const patchConfig = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await adminFetch("/api/admin/leaderboard", {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Update failed");
    },
    onSuccess: () => {
      toast.success("Leaderboard updated");
      queryClient.invalidateQueries({ queryKey: ["admin-leaderboard"] });
    },
  });

  const toggleCheatFlag = (userId: string) => {
    const flags: string[] = data?.config?.cheatingFlags || [];
    const next = flags.includes(userId) ? flags.filter((id) => id !== userId) : [...flags, userId];
    patchConfig.mutate({ cheatingFlags: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-white">Leaderboard Management</h1>
          <p className="text-muted-foreground">Rankings oversight, cycles, and anti-cheat</p>
        </div>
        <Button
          variant="outline"
          className="border-white/10"
          onClick={() =>
            patchConfig.mutate({
              cycleStartedAt: new Date(),
              cycle: data?.config?.cycle === "weekly" ? "weekly" : "monthly",
            })
          }
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Reset cycle
        </Button>
      </div>

      <div className="flex gap-2">
        <Button
          size="sm"
          variant={data?.config?.cycle === "weekly" ? "default" : "outline"}
          onClick={() => patchConfig.mutate({ cycle: "weekly" })}
        >
          Weekly
        </Button>
        <Button
          size="sm"
          variant={data?.config?.cycle === "monthly" ? "default" : "outline"}
          onClick={() => patchConfig.mutate({ cycle: "monthly" })}
        >
          Monthly
        </Button>
        <Button
          size="sm"
          variant={data?.config?.rewardsEnabled ? "default" : "outline"}
          onClick={() => patchConfig.mutate({ rewardsEnabled: !data?.config?.rewardsEnabled })}
        >
          <Gift className="h-4 w-4 mr-1" />
          Rewards {data?.config?.rewardsEnabled ? "ON" : "OFF"}
        </Button>
      </div>

      <Card className="glass-card border-white/5">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" /> Current rankings (IRS)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : (
            <div className="space-y-2">
              {data?.rankings?.map((row: {
                rank: number;
                fullName: string;
                score: number;
                tier: string;
                userId: string;
                flagged: boolean;
              }) => (
                <div
                  key={row.userId}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-lg",
                    row.flagged ? "bg-red-500/10" : "bg-white/5"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-primary font-bold w-8">#{row.rank}</span>
                    <span className="text-white">{row.fullName}</span>
                    <span className="text-muted-foreground text-sm">{row.tier}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-white font-bold">{row.score}</span>
                    <Button size="sm" variant="ghost" onClick={() => toggleCheatFlag(row.userId)}>
                      <AlertTriangle
                        className={cn("h-4 w-4", row.flagged && "text-red-500 fill-red-500")}
                      />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
