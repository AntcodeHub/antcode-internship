"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Plus, Search, Trash2, Edit, Clock, Award } from "lucide-react";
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
import { Assessment } from "@/types";

export default function CompanyAssessments() {
  const { user } = useAppStore();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState<"Beginner" | "Intermediate" | "Advanced">("Beginner");
  const [duration, setDuration] = useState("");
  const [questionsCount, setQuestionsCount] = useState("");
  const [description, setDescription] = useState("");
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Real-time fetch assessments
  useEffect(() => {
    if (!user?.id) return;

    const assessmentsRef = collection(db, "assessments");
    const q = query(assessmentsRef, where("companyId", "==", user.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const assessmentsData = snapshot.docs.map(
        (doc: any) => ({ id: doc.id, ...doc.data() } as Assessment)
      );
      setAssessments(assessmentsData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching assessments:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user?.id]);

  // Create assessment mutation
  const createMutation = useMutation({
    mutationFn: async (assessmentData: any) => {
      const response = await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assessmentData),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create assessment');
      }
      return response.json();
    },
    onSuccess: () => {
      toast.success("Assessment created successfully");
      setIsCreateDialogOpen(false);
      setTitle("");
      setCategory("");
      setDuration("");
      setQuestionsCount("");
      setDescription("");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create assessment");
    },
  });

  const handleCreate = () => {
    if (!title || !category || !duration || !questionsCount) {
      toast.error("Please fill in all required fields");
      return;
    }
    createMutation.mutate({
      companyId: user?.id,
      title,
      category,
      difficulty,
      duration,
      questionsCount,
      description,
    });
  };

  const filteredAssessments = assessments.filter((assessment: Assessment) =>
    assessment.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    assessment.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={cn('flex', 'flex-col', 'sm:flex-row', 'justify-between', 'items-start', 'sm:items-center', 'gap-4')}>
        <div>
          <h1 className={cn('text-2xl', 'font-bold', 'text-white')}>Assessments</h1>
          <p className="text-muted-foreground">Create and manage skill assessments for candidates</p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className={cn('bg-primary', 'hover:bg-primary/90', 'text-white')}
        >
          <Plus className={cn('mr-2', 'h-4', 'w-4')} />
          Create Assessment
        </Button>
      </div>

      {/* Search */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          <div className="relative">
            <Search className={cn('absolute', 'left-3', 'top-1/2', '-translate-y-1/2', 'text-muted-foreground', 'h-4', 'w-4')} />
            <Input
              placeholder="Search assessments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn('pl-10', 'bg-white/5', 'border-white/10', 'text-white', 'placeholder:text-muted-foreground')}
            />
          </div>
        </CardContent>
      </Card>

      {/* Assessments Table */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          {isLoading ? (
            <div className={cn('flex', 'items-center', 'justify-center', 'py-12')}>
              <div className={cn('animate-spin', 'rounded-full', 'h-8', 'w-8', 'border-b-2', 'border-primary')}></div>
            </div>
          ) : filteredAssessments.length === 0 ? (
            <div className={cn('text-center', 'py-12', 'text-muted-foreground')}>
              No assessments found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10">
                    <TableHead className="text-muted-foreground">Title</TableHead>
                    <TableHead className="text-muted-foreground">Category</TableHead>
                    <TableHead className="text-muted-foreground">Difficulty</TableHead>
                    <TableHead className="text-muted-foreground">Duration</TableHead>
                    <TableHead className="text-muted-foreground">Questions</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssessments.map((assessment: Assessment) => (
                    <TableRow key={assessment.id} className="border-white/5">
                      <TableCell className={cn('text-white', 'font-medium')}>
                        {assessment.title}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {assessment.category}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "px-2 py-1 rounded-full text-xs font-medium",
                            assessment.difficulty === 'Beginner'
                              ? "bg-green-500/20 text-green-500"
                              : assessment.difficulty === 'Intermediate'
                              ? "bg-yellow-500/20 text-yellow-500"
                              : "bg-red-500/20 text-red-500"
                          )}
                        >
                          {assessment.difficulty}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className={cn('flex', 'items-center', 'gap-1')}>
                          <Clock className={cn('h-4', 'w-4')} />
                          {assessment.duration} min
                        </div>
                      </TableCell>
                      <TableCell className="text-white">
                        {assessment.questionsCount}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "px-2 py-1 rounded-full text-xs font-medium",
                            assessment.status === 'active'
                              ? "bg-green-500/20 text-green-500"
                              : "bg-gray-500/20 text-gray-500"
                          )}
                        >
                          {assessment.status || 'Active'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className={cn('flex', 'items-center', 'gap-2')}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={cn('text-white', 'hover:bg-white/5')}
                          >
                            <Edit className={cn('h-4', 'w-4')} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={cn('text-destructive', 'hover:bg-destructive/10')}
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

      {/* Create Assessment Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className={cn('bg-[#13131A]', 'border-white/10', 'text-white', 'max-w-2xl')}>
          <DialogHeader>
            <DialogTitle>Create New Assessment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-muted-foreground">Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={cn('bg-white/5', 'border-white/10', 'text-white')}
                placeholder="JavaScript Fundamentals"
              />
            </div>
            <div>
              <Label className="text-muted-foreground">Category</Label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={cn('bg-white/5', 'border-white/10', 'text-white')}
                placeholder="Programming, Design, etc."
              />
            </div>
            <div>
              <Label className="text-muted-foreground">Difficulty</Label>
              <div className={cn('grid', 'grid-cols-3', 'gap-2', 'mt-2')}>
                {['Beginner', 'Intermediate', 'Advanced'].map((level) => (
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
                <Label className="text-muted-foreground">Duration (minutes)</Label>
                <Input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className={cn('bg-white/5', 'border-white/10', 'text-white')}
                  placeholder="30"
                />
              </div>
              <div>
                <Label className="text-muted-foreground">Number of Questions</Label>
                <Input
                  type="number"
                  value={questionsCount}
                  onChange={(e) => setQuestionsCount(e.target.value)}
                  className={cn('bg-white/5', 'border-white/10', 'text-white')}
                  placeholder="10"
                />
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Description</Label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={cn('w-full', 'bg-white/5', 'border-white/10', 'text-white', 'p-3', 'rounded-md', 'min-h-[100px]')}
                placeholder="Describe the assessment..."
              />
            </div>
            <Button
              onClick={handleCreate}
              disabled={createMutation.isPending}
              className={cn('w-full', 'bg-primary', 'hover:bg-primary/90')}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Assessment'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
