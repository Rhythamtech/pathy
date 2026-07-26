import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { RoadmapRecord } from "../types";
import { deleteRoadmap, deleteMultipleRoadmaps } from "../lib/mock/roadmaps";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Select } from "./ui/select";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "./ui/dropdown-menu";
import { EmptyState } from "./EmptyState";
import {
  Search,
  BookOpen,
  Calendar,
  Layers,
  MoreVertical,
  Trash2,
  ExternalLink,
  Sparkles,
  CheckSquare,
  Square,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "../lib/utils";

interface RoadmapsListProps {
  roadmaps: RoadmapRecord[];
  onRefresh: () => void;
  onLoadDemo: () => void;
}

export const RoadmapsList: React.FC<RoadmapsListProps> = ({
  roadmaps,
  onRefresh,
  onLoadDemo,
}) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filteredRoadmaps = roadmaps
    .filter((r) => {
      const matchesSearch =
        r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.requirement.topic.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesLevel =
        levelFilter === "all" || r.requirement.current_level === levelFilter;
      return matchesSearch && matchesLevel;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleToggleSelect = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredRoadmaps.length && filteredRoadmaps.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredRoadmaps.map((r) => r.id));
    }
  };

  const handleDeleteSingle = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (confirm("Are you sure you want to remove this roadmap?")) {
      deleteRoadmap(id);
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      toast.success("Roadmap removed");
      onRefresh();
    }
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Are you sure you want to delete ${selectedIds.length} selected roadmap(s)?`)) {
      deleteMultipleRoadmaps(selectedIds);
      toast.success(`${selectedIds.length} roadmap(s) deleted successfully`);
      setSelectedIds([]);
      onRefresh();
    }
  };

  const isAllSelected =
    filteredRoadmaps.length > 0 && selectedIds.length === filteredRoadmaps.length;

  return (
    <div className="space-y-6 font-sans">
      {/* Search & Bulk Actions Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search roadmaps by title or topic..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-background border-border text-foreground focus:border-primary focus:ring-1 focus:ring-primary rounded-[12px] h-11"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="w-full sm:w-44">
            <Select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="bg-background border-border text-foreground rounded-[12px] h-11"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </Select>
          </div>

          {filteredRoadmaps.length > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={handleSelectAll}
              className="h-11 px-3.5 border-border bg-card text-xs font-mono shrink-0 gap-1.5 cursor-pointer"
            >
              {isAllSelected ? (
                <CheckSquare className="h-4 w-4 text-primary" />
              ) : (
                <Square className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="hidden sm:inline">
                {isAllSelected ? "Deselect All" : "Select All"}
              </span>
            </Button>
          )}

          {selectedIds.length > 0 && (
            <Button
              type="button"
              onClick={handleDeleteSelected}
              className="h-11 px-4 bg-red-600 hover:bg-red-700 text-white font-mono text-xs font-bold rounded-[14px] shrink-0 gap-1.5 shadow-md cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete ({selectedIds.length})</span>
            </Button>
          )}
        </div>
      </div>

      {filteredRoadmaps.length === 0 ? (
        <EmptyState
          title="No roadmaps found"
          description={
            searchTerm || levelFilter !== "all"
              ? "Try adjusting your search criteria or level filter."
              : "Generate your first personalized AI learning roadmap today."
          }
          actionText="Generate Roadmap"
          onAction={() => navigate("/app/generate")}
          secondaryActionText="Load Demo Data"
          onSecondaryAction={onLoadDemo}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRoadmaps.map((r) => {
            const formattedDate = new Date(r.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            });
            const isSelected = selectedIds.includes(r.id);

            return (
              <Card
                key={r.id}
                onClick={() => navigate(`/app/roadmap/${r.id}`)}
                className={cn(
                  "group relative flex flex-col justify-between overflow-hidden border-border bg-card p-5 shadow-lg transition-all duration-200 cursor-pointer rounded-[19px]",
                  isSelected
                    ? "border-primary bg-accent/30 shadow-[0_0_16px_rgba(212,61,23,0.25)]"
                    : "hover:border-primary/40"
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleToggleSelect(r.id, e)}
                        className="p-1 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                        title={isSelected ? "Deselect" : "Select"}
                      >
                        {isSelected ? (
                          <CheckSquare className="h-4.5 w-4.5 text-primary" />
                        ) : (
                          <Square className="h-4.5 w-4.5 text-muted-foreground group-hover:text-foreground" />
                        )}
                      </button>

                      <Badge className="bg-accent text-accent-foreground border-primary/40 font-mono text-[11px] uppercase rounded-full">
                        <Layers className="mr-1 h-3 w-3" />
                        {r.requirement.current_level}
                      </Badge>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger>
                        <button
                          type="button"
                          onClick={(e) => e.stopPropagation()}
                          className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="right">
                        <DropdownMenuItem onClick={() => navigate(`/app/roadmap/${r.id}`)}>
                          <ExternalLink className="mr-2 h-4 w-4 text-primary" />
                          <span>Open Roadmap</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteSingle(r.id)}
                          className="text-red-500 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="mr-2 h-4 w-4 text-red-500" />
                          <span>Delete</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <h3 className="text-base font-bold text-foreground font-sans tracking-tight line-clamp-2 group-hover:text-primary transition-colors">
                    {r.title}
                  </h3>

                  <div className="flex items-start gap-2 text-xs text-muted-foreground">
                    <BookOpen className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                    <span className="line-clamp-1 font-medium text-foreground">
                      {r.roadmap.selected_course}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-primary" />
                    <span>{formattedDate}</span>
                  </div>
                  <span className="text-primary font-semibold group-hover:underline flex items-center gap-1">
                    View <Sparkles className="h-3 w-3 text-primary" />
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
