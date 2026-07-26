import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { UserRequirement } from "../types";
import { startRun } from "../lib/mock/pipeline";
import { getSettings } from "../lib/mock/settings";
import { PageHeader } from "../components/PageHeader";
import { RequirementForm } from "../components/RequirementForm";
import { RequirementSummaryCard } from "../components/RequirementSummaryCard";
import { toast } from "sonner";

export const Generate: React.FC = () => {
  const navigate = useNavigate();
  const settings = getSettings();

  const initialRequirement: UserRequirement = {
    topic: "",
    current_level: settings.default_level || "beginner",
    target_outcome: "",
    preferred_language: settings.default_language || "English",
  };

  const [liveRequirement, setLiveRequirement] = useState<UserRequirement>(initialRequirement);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleValuesChange = useCallback((data: UserRequirement) => {
    setLiveRequirement(data);
  }, []);

  const handleSubmit = (data: UserRequirement) => {
    setIsSubmitting(true);
    try {
      const runId = startRun(data);
      toast.success("Research pipeline initialized!");
      navigate(`/app/run/${runId}`);
    } catch (err) {
      console.error("Error starting run:", err);
      toast.error("Failed to initialize pipeline.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <PageHeader
        title="Define Learning Pathway Goal"
        subtitle="Provide your target topic and skill level. The Aether AI pipeline will research YouTube creators, aggregate Reddit reviews, and rank top courses."
        badgeText="Step 1 of 3"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7">
          <RequirementForm
            initialValues={initialRequirement}
            onSubmit={handleSubmit}
            onValuesChange={handleValuesChange}
            isLoading={isSubmitting}
          />
        </div>

        <div className="lg:col-span-5 sticky top-24">
          <RequirementSummaryCard requirement={liveRequirement} />
        </div>
      </div>
    </div>
  );
};
