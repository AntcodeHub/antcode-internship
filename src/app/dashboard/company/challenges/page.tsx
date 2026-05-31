"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Plus, Search, Trash2, Edit, Clock, Award, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAppStore } from "@/store/use-app-store";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { Challenge } from "@/types";

export default function CompanyChallenges() {
  const { user } = useAppStore();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Easy");
  const [rewardPoints, setRewardPoints] = useState("");
  const [deadline, setDeadline] = useState("");
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Real-time fetch challenges
  useEffect(() => {
    if (!user?.id) return;

    const challengesRef = collection(db, "challenges");
    const q = query(challengesRef, where("companyId", "==", user.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const challengesData = snapshot.docs.map(
        (doc: any) => ({ id: doc.id, ...doc.data() } as Challenge)
      );
      setChallenges(challengesData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching challenges:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user?.id]);

  // Create challenge mutation
  const createMutation = useMutation({
    mutationFn: async (challengeData: any) => {
      const response = await fetch('/api/challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(challengeData),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create challenge');
      }
      return response.json();
    },
    onSuccess: () => {
      toast.success("Challenge created successfully");
      setIsCreateDialogOpen(false);
      setTitle("");
      setDescription("");
      setRewardPoints("");
      setDeadline("");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create challenge");
    },
  });

  const handleCreate = () => {
    if (!title || !description || !rewardPoints || !deadline) {
      toast.error("Please fill in all required fields");
      return;
    }
    createMutation.mutate({
      companyId: user?.id,
      title,
      description,
      difficulty,
      rewardPoints,
      deadline,
    });
  };

  const filteredChallenges = challenges.filter((challenge: Challenge) =>
    challenge.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    challenge.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={cn('flex', 'flex-col', 'sm:flex-row', 'justify-between', 'items-start', 'sm:items-center', 'gap-4')}>
        <div>
          <h1 className={cn('text-2xl', 'font-bold', 'text-white')}>Challenges</h1>
          <p className="text-muted-foreground">Create and manage coding challenges for candidates</p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className={cn('bg-primary', 'hover:bg-primary/90', 'text-white')}
        >
          <Plus className={cn('mr-2', 'h-4', 'w-4')} />
          Create Challenge
        </Button>
      </div>

      {/* Search */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          <div className="relative">
            <Search className={cn('absolute', 'left-3', 'top-1/2', '-translate-y-1/2', 'text-muted-foreground', 'h-4', 'w-4')} />
            <Input
              placeholder="Search challenges..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn('pl-10', 'bg-white/5', 'border-white/10', 'text-white', 'placeholder:text-muted-foreground')}
            />
          </div>
        </CardContent>
      </Card>

      {/* Challenges Table */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          {isLoading ? (
            <div className={cn('flex', 'items-center', 'justify-center', 'py-12')}>
              <div className={cn('animate-spin', 'rounded-full', 'h-8', 'w-8', 'border-b-2', 'border-primary')}></div>
            </div>
          ) : filteredChallenges.length === 0 ? (
            <div className={cn('text-center', 'py-12', 'text-muted-foreground')}>
              No challenges found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10">
                    <TableHead className="text-muted-foreground">Title</TableHead>
                    <TableHead className="text-muted-foreground">Difficulty</TableHead>
                    <TableHead className="text-muted-foreground">Reward Points</TableHead>
                    <TableHead className="text-muted-foreground">Participants</TableHead>
                    <TableHead className="text-muted-foreground">Deadline</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredChallenges.map((challenge: Challenge) => (
                    <TableRow key={challenge.id} className="border-white/5">
                      <TableCell className={cn('text-white', 'font-medium')}>
                        {challenge.title}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "px-2 py-1 rounded-full text-xs font-medium",
                            challenge.difficulty === 'Easy'
                              ? "bg-green-500/20 text-green-500"
                              : challenge.difficulty === 'Medium'
                              ? "bg-yellow-500/20 text-yellow-500"
                              : "bg-red-500/20 text-red-500"
                          )}
                        >
                          {challenge.difficulty}
                        </span>
                      </TableCell>
                      <TableCell className="text-white">
                        <div className={cn('flex', 'items-center', 'gap-1')}>
                          <Award className={cn('h-4', 'w-4')} />
                          {challenge.rewardPoints}
                        </div>
                      </TableCell>
                      <TableCell className="text-white">
                        <div className={cn('flex', 'items-center', 'gap-1')}>
                          <Users className={cn('h-4', 'w-4')} />
                          {challenge.participantsCount || 0}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className={cn('flex', 'items-center', 'gap-1')}>
                          <Clock className={cn('h-4', 'w-4')} />
                          {challenge.deadline ? new Date(challenge.deadline).toLocaleDateString() : "N/A"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "px-2 py-1 rounded-full text-xs font-medium",
                            challenge.status === 'active'
                              ? "bg-green-500/20 text-green-500"
                              : "bg-gray-500/20 text-gray-500"
                          )}
                        >
                          {challenge.status || 'Active'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className={cn('flex', 'items-center', 'gap-2')}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-white hover:bg-white/5"
                          >
                            <Edit className={cn('h-4', 'w-4')} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className={cn('h-4', 'w-4')} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Challenge Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className={cn('bg-[#13131A]', 'border-white/10', 'text-white', 'max-w-2xl')}>
          <DialogHeader>
            <DialogTitle>Create New Challenge</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-muted-foreground">Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={cn('bg-white/5', 'border-white/10', 'text-white')}
                placeholder="Build a Todo App"
              />
            </div>
            <div>
              <Label className="text-muted-foreground">Description</Label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={cn('w-full', 'bg-white/5', 'border-white/10', 'text-white', 'p-3', 'rounded-md', 'min-h-[100px]')}
                placeholder="Describe the challenge requirements..."
              />
            </div>
            <div>
              <Label className="text-muted-foreground">Difficulty</Label>
              <div className={cn('grid', 'grid-cols-3', 'gap-2', 'mt-2')}>
                {['Easy', 'Medium', 'Hard'].map((level) => (
                  <Button
                    key={level}
                    variant={difficulty === level ? 'default' : 'outline'}
                    onClick={() => setDifficulty(level as any)}
                    className={difficulty === level ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
                  >
                    {level}
                  </Button>
                ))}
              </div>
            </div>
            <div className={cn('grid', 'grid-cols-2', 'gap-4')}>
              <div>
                <Label className="text-muted-foreground">Reward Points</Label>
                <Input
                  type="number"
                  value={rewardPoints}
                  onChange={(e) => setRewardPoints(e.target.value)}
                  className={cn('bg-white/5', 'border-white/10', 'text-white')}
                  placeholder="100"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Deadline</Label>
                <Input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className={cn('bg-white/5', 'border-white/10', 'text-white')}
                />
              </div>
            </div>
            <Button
              onClick={handleCreate}
              disabled={createMutation.isPending}
              className={cn('w-full', 'bg-primary', 'hover:bg-primary/90')}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Challenge'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
