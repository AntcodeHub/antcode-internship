"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FileText, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { adminFetch } from "@/lib/admin-fetch";
import { CMSPost } from "@/types";

export default function ContentManagementPage() {
  const [form, setForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    category: "blog" as CMSPost["category"],
    published: false,
  });

  const queryClient = useQueryClient();

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["admin-cms"],
    queryFn: async () => {
      const res = await adminFetch("/api/admin/cms");
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      return json.posts as CMSPost[];
    },
  });

  const createPost = useMutation({
    mutationFn: async () => {
      const res = await adminFetch("/api/admin/cms", {
        method: "POST",
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Create failed");
    },
    onSuccess: () => {
      toast.success("Post created");
      setForm({ title: "", slug: "", excerpt: "", content: "", category: "blog", published: false });
      queryClient.invalidateQueries({ queryKey: ["admin-cms"] });
    },
  });

  const deletePost = useMutation({
    mutationFn: async (id: string) => {
      await adminFetch(`/api/admin/cms/${id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      toast.success("Post deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-cms"] });
    },
  });

  const togglePublish = useMutation({
    mutationFn: async ({ id, published }: { id: string; published: boolean }) => {
      await adminFetch(`/api/admin/cms/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ published }),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-cms"] }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Content Management</h1>
        <p className="text-muted-foreground">Blog, career tips, updates, and learning resources</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Plus className="h-5 w-5" /> New post
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              placeholder="Title"
              value={form.title}
              onChange={(e) =>
                setForm({
                  ...form,
                  title: e.target.value,
                  slug: e.target.value.toLowerCase().replace(/\s+/g, "-"),
                })
              }
              className="bg-white/5 border-white/10"
            />
            <div className="flex flex-wrap gap-1">
              {(["blog", "career_tip", "update", "resource"] as const).map((c) => (
                <Button
                  key={c}
                  size="sm"
                  variant={form.category === c ? "default" : "outline"}
                  onClick={() => setForm({ ...form, category: c })}
                >
                  {c.replace("_", " ")}
                </Button>
              ))}
            </div>
            <Textarea
              placeholder="Excerpt"
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="bg-white/5 border-white/10"
            />
            <Textarea
              placeholder="Content (markdown)"
              rows={6}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="bg-white/5 border-white/10"
            />
            <Button className="w-full bg-primary" onClick={() => createPost.mutate()}>
              Publish / save draft
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="h-5 w-5" /> Posts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[500px] overflow-y-auto">
            {isLoading ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : posts.length === 0 ? (
              <p className="text-muted-foreground">No posts yet</p>
            ) : (
              posts.map((post) => (
                <div key={post.id} className="p-3 bg-white/5 rounded-lg flex justify-between gap-2">
                  <div>
                    <p className="text-white font-medium">{post.title}</p>
                    <p className="text-xs text-muted-foreground capitalize">{post.category}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => togglePublish.mutate({ id: post.id, published: !post.published })}
                    >
                      {post.published ? "Unpub" : "Pub"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => {
                        if (confirm("Delete?")) deletePost.mutate(post.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
