import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiGetSavedRoadmaps } from "../lib/api";
import { getSavedRoadmapsList, seedDemoRoadmaps } from "../lib/mock/roadmaps";
import { PageHeader } from "../components/PageHeader";
import { RoadmapsList } from "../components/RoadmapsList";
import { Button } from "../components/ui/button";
import { PlusCircle, Database } from "lucide-react";
import { toast } from "sonner";

export const Roadmaps: React.FC = () => {
  const navigate = useNavigate();
  const [roadmaps, setRoadmaps] = useState<any[]>([]);

  const refreshRoadmaps = async () => {
    try {
      const data = await apiGetSavedRoadmaps();
      if (data && data.length > 0) {
        setRoadmaps(data);
      } else {
        setRoadmaps(getSavedRoadmapsList());
      }
    } catch {
      setRoadmaps(getSavedRoadmapsList());
    }
  };

  useEffect(() => {
    refreshRoadmaps();
  }, []);

  const handleSeedDemo = () => {
    seedDemoRoadmaps();
    refreshRoadmaps();
    toast.success("Demo roadmaps loaded!");
  };

  return (
    <div className="space-y-6 font-sans">
      <PageHeader
        title="My Private Saved Roadmaps"
        subtitle="Manage and view your generated AI learning pathways saved in your private database space. Access full course syllabi, community review evidence, and topic resources anytime."
        badgeText="Private Library"
      >
        <div className="flex items-center gap-2">
          <Button
            onClick={handleSeedDemo}
            variant="outline"
            className="aether-btn-secondary h-10 px-4 text-xs font-mono"
          >
            <Database className="mr-1.5 h-3.5 w-3.5 text-primary" />
            Seed Demo Data
          </Button>

          <Button
            onClick={() => navigate("/app/generate")}
            className="aether-btn-primary h-10 px-5 text-xs font-mono"
          >
            <PlusCircle className="mr-1.5 h-4 w-4" />
            New Roadmap
          </Button>
        </div>
      </PageHeader>

      <RoadmapsList
        roadmaps={roadmaps}
        onRefresh={refreshRoadmaps}
        onLoadDemo={handleSeedDemo}
      />
    </div>
  );
};
