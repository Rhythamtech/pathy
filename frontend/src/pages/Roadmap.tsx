import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { RoadmapRecord } from "../types";
import { getSavedRoadmaps } from "../lib/mock/roadmaps";
import { getRun } from "../lib/mock/pipeline";
import { PageHeader } from "../components/PageHeader";
import { RoadmapHeader } from "../components/RoadmapHeader";
import { RoadmapTopicCard } from "../components/RoadmapTopicCard";
import { MarkdownExportButtons } from "../components/MarkdownExportButtons";
import { Card } from "../components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { AlertTriangle, BookOpen, Layers, Code, FileText, Share2 } from "lucide-react";
import { toast } from "sonner";

export const Roadmap: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("topics");

  const record: RoadmapRecord | null = React.useMemo(() => {
    if (!id) return null;
    const saved = getSavedRoadmaps();
    if (saved[id]) return saved[id];
    const run = getRun(id);
    if (run && run.roadmap) {
      return {
        id: run.id,
        userId: "demo_user",
        title: run.roadmap.title,
        requirement: run.requirement,
        roadmap: run.roadmap,
        markdown: run.markdown || "",
        status: "completed",
        createdAt: run.createdAt,
        updatedAt: run.updatedAt || run.createdAt,
      };
    }
    return null;
  }, [id]);

  if (!record) {
    return (
      <div className="space-y-6 font-sans">
        <PageHeader title="Roadmap Not Found" subtitle="Could not locate saved roadmap data." />
        <Card className="p-8 text-center border-border bg-card text-foreground space-y-4 shadow-xl">
          <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto" />
          <p className="text-sm font-mono text-muted-foreground">Requested roadmap ID: {id}</p>
          <Button onClick={() => navigate("/app/roadmaps")} className="aether-btn-primary px-6">
            View My Roadmaps
          </Button>
        </Card>
      </div>
    );
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Roadmap link copied to clipboard!");
    } catch {
      toast.error("Failed to copy link.");
    }
  };

  return (
    <div className="space-y-8 font-sans">
      <PageHeader
        title={record.roadmap.title}
        subtitle={`Personalized ${record.requirement.current_level} topic-by-topic learning pathway.`}
        badgeText="Final Roadmap"
      >
        <div className="flex items-center gap-2">
          <Button
            onClick={handleShare}
            variant="outline"
            className="aether-btn-secondary h-9 px-3 text-xs"
          >
            <Share2 className="mr-1.5 h-3.5 w-3.5 text-primary" />
            Share
          </Button>
          <MarkdownExportButtons record={record} />
        </div>
      </PageHeader>

      <RoadmapHeader record={record} />

      <Tabs defaultValue="topics" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <TabsList>
            <TabsTrigger value="topics">
              <Layers className="mr-2 h-4 w-4" />
              Topic-by-Topic Roadmap ({record.roadmap.topics.length})
            </TabsTrigger>
            <TabsTrigger value="markdown">
              <FileText className="mr-2 h-4 w-4" />
              Markdown View
            </TabsTrigger>
            <TabsTrigger value="json">
              <Code className="mr-2 h-4 w-4" />
              JSON Payload
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="topics">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Sticky Mini TOC */}
            <div className="hidden lg:block lg:col-span-4 sticky top-24">
              <Card className="p-5 border-border bg-card rounded-[19px] space-y-4 shadow-xl">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-foreground uppercase tracking-wider border-b border-border pb-3">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span>Module Index</span>
                </div>
                <nav className="space-y-2 font-sans text-xs">
                  {record.roadmap.topics.map((t) => (
                    <a
                      key={t.topic_number}
                      href={`#topic-${t.topic_number}`}
                      className="group flex items-start gap-2.5 p-2 rounded-[10px] text-muted-foreground hover:bg-muted hover:text-primary transition-colors"
                    >
                      <Badge className="bg-accent text-accent-foreground border-primary/40 font-mono text-[10px] shrink-0 mt-0.5 rounded-full">
                        0{t.topic_number}
                      </Badge>
                      <span className="line-clamp-2 font-medium">{t.topic}</span>
                    </a>
                  ))}
                </nav>
              </Card>
            </div>

            {/* Topic Cards List */}
            <div className="lg:col-span-8 space-y-6">
              {record.roadmap.topics.map((topic) => (
                <RoadmapTopicCard
                  key={topic.topic_number}
                  roadmapId={record.id}
                  topic={topic}
                />
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="markdown">
          <Card className="p-6 border-border bg-card rounded-[19px] shadow-xl space-y-4 font-mono">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
                Raw Markdown Output
              </span>
              <MarkdownExportButtons record={record} />
            </div>
            <pre className="p-5 bg-background rounded-[14px] border border-border text-xs text-foreground overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {record.markdown}
            </pre>
          </Card>
        </TabsContent>

        <TabsContent value="json">
          <Card className="p-6 border-border bg-card rounded-[19px] shadow-xl space-y-4 font-mono">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
                Full Roadmap JSON Document
              </span>
              <MarkdownExportButtons record={record} />
            </div>
            <pre className="p-5 bg-background rounded-[14px] border border-border text-xs text-emerald-600 dark:text-emerald-400 overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {JSON.stringify(record, null, 2)}
            </pre>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
