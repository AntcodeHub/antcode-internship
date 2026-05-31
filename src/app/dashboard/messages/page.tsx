"use client";

import { MessageSquare, Bot } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/student/page-header";

export default function MessagesPage() {
  return (
    <div className="space-y-8 pb-16">
      <PageHeader
        title="Messages"
        description="Chat with companies, receive interview invites, and ask about roles."
      />

      <Card className="glass-card border-white/5">
        <CardContent className="py-16 text-center space-y-4">
          <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto" />
          <p className="text-white font-medium">Messaging coming soon</p>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            You will be able to message recruiters when your application moves to Interview
            or Accepted status. An AI assistant in chat is planned for a future release.
          </p>
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Bot className="h-4 w-4" /> AI chat assistant — roadmap
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
