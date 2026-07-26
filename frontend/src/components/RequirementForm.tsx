import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import type { UserRequirement } from "../types";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select } from "./ui/select";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Sparkles, RotateCcw, ArrowRight } from "lucide-react";

const requirementSchema = z.object({
  topic: z.string().min(2, "Topic must be at least 2 characters long"),
  current_level: z.enum(["beginner", "intermediate", "advanced"] as const),
  target_outcome: z.string().min(5, "Target outcome must be at least 5 characters"),
  preferred_language: z.string().min(1, "Please select a language"),
});

interface RequirementFormProps {
  initialValues: UserRequirement;
  onSubmit: (data: UserRequirement) => void;
  onValuesChange: (data: UserRequirement) => void;
  isLoading?: boolean;
}

export const RequirementForm: React.FC<RequirementFormProps> = ({
  initialValues,
  onSubmit,
  onValuesChange,
  isLoading = false,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<UserRequirement>({
    resolver: zodResolver(requirementSchema),
    defaultValues: initialValues,
    mode: "onChange",
  });

  const topicVal = watch("topic");
  const levelVal = watch("current_level");
  const outcomeVal = watch("target_outcome");
  const langVal = watch("preferred_language");

  React.useEffect(() => {
    onValuesChange({
      topic: topicVal || "",
      current_level: levelVal || "beginner",
      target_outcome: outcomeVal || "",
      preferred_language: langVal || "English",
    });
  }, [topicVal, levelVal, outcomeVal, langVal, onValuesChange]);

  const handleReset = () => {
    reset(initialValues);
  };

  const isFormValid = (topicVal || "").trim().length >= 2 && (outcomeVal || "").trim().length >= 5;

  return (
    <Card className="p-6 bg-card border-border rounded-[19px] shadow-xl space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Topic Input */}
        <div className="space-y-2">
          <Label htmlFor="topic" className="text-foreground font-semibold text-sm">
            Learning Goal / Topic <span className="text-primary">*</span>
          </Label>
          <Input
            id="topic"
            placeholder="e.g. FastAPI production agents, System Design, React 19 & Next.js"
            {...register("topic")}
            className="bg-background border-border focus:border-primary focus:ring-1 focus:ring-primary text-foreground rounded-[12px] h-11"
          />
          {errors.topic && (
            <p className="text-xs text-destructive font-mono">{errors.topic.message}</p>
          )}
        </div>

        {/* Level Select */}
        <div className="space-y-2">
          <Label htmlFor="current_level" className="text-foreground font-semibold text-sm">
            Current Skill Level <span className="text-primary">*</span>
          </Label>
          <Select id="current_level" {...register("current_level")} className="bg-background border-border rounded-[12px] h-11 text-foreground">
            <option value="beginner">Beginner — Starting from fundamentals</option>
            <option value="intermediate">Intermediate — Practical knowledge</option>
            <option value="advanced">Advanced — Engineering for scale</option>
          </Select>
          {errors.current_level && (
            <p className="text-xs text-destructive font-mono">{errors.current_level.message}</p>
          )}
        </div>

        {/* Target Outcome */}
        <div className="space-y-2">
          <Label htmlFor="target_outcome" className="text-foreground font-semibold text-sm">
            Target Outcome <span className="text-primary">*</span>
          </Label>
          <Textarea
            id="target_outcome"
            rows={3}
            placeholder="What specific projects or skills do you want to achieve?"
            {...register("target_outcome")}
            className="bg-background border-border focus:border-primary focus:ring-1 focus:ring-primary text-foreground rounded-[12px]"
          />
          {errors.target_outcome && (
            <p className="text-xs text-destructive font-mono">{errors.target_outcome.message}</p>
          )}
        </div>

        {/* Preferred Language */}
        <div className="space-y-2">
          <Label htmlFor="preferred_language" className="text-foreground font-semibold text-sm">
            Preferred Language <span className="text-primary">*</span>
          </Label>
          <Select id="preferred_language" {...register("preferred_language")} className="bg-background border-border rounded-[12px] h-11 text-foreground">
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Spanish">Spanish</option>
            <option value="French">French</option>
            <option value="German">German</option>
          </Select>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <Button
            type="button"
            variant="ghost"
            onClick={handleReset}
            className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-[18px]"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>

          <Button
            type="submit"
            disabled={!isFormValid || isLoading}
            className="aether-btn-primary px-7 py-5 h-12 shadow-[0_4px_24px_rgba(212,61,23,0.35)] cursor-pointer"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                Initializing...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                <span>Start Research Pipeline</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
};
