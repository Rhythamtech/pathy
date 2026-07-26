import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getSettings, saveSettings, validateLlmCredentials } from "../lib/mock/settings";
import { PageHeader } from "../components/PageHeader";
import { ThemeToggle } from "../components/ThemeToggle";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select } from "../components/ui/select";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { User, Key, Sliders, ShieldCheck, Save, Palette, Volume2, VolumeX, Bell } from "lucide-react";
import { toast } from "sonner";
import { playTingSound } from "../lib/sound";

export const Settings: React.FC = () => {
  const { user } = useAuth();
  const [settings, setSettingsState] = useState(() => getSettings());

  const [apiKey, setApiKey] = useState(settings.llm.api_key);
  const [baseUrl, setBaseUrl] = useState(settings.llm.base_url);
  const [modelName, setModelName] = useState(settings.llm.model_name);

  const [isValidating, setIsValidating] = useState(false);

  const handleSaveDefaults = () => {
    saveSettings(settings);
    toast.success("Preferences updated successfully!");
  };

  const handleValidateCredentials = async () => {
    setIsValidating(true);
    try {
      const res = await validateLlmCredentials(apiKey, baseUrl, modelName);
      if (res.success) {
        const updated = {
          ...settings,
          llm: {
            api_key: apiKey,
            base_url: baseUrl,
            model_name: modelName,
            validated: true,
          },
        };
        setSettingsState(updated);
        saveSettings(updated);
        toast.success(res.message || "LLM credentials validated & saved!");
      } else {
        toast.error(res.message || "Failed to validate credentials.");
      }
    } catch {
      toast.error("An error occurred during credentials validation.");
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="space-y-8 font-sans">
      <PageHeader
        title="Settings & Configurations"
        subtitle="Manage your profile information, appearance preference, default pipeline settings, and LLM credentials."
        badgeText="Preferences"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-6">
          {/* Appearance & Theme Card */}
          <Card className="p-6 border-border bg-card rounded-[19px] space-y-5 shadow-lg">
            <div className="flex items-center gap-2 border-b border-border pb-3 font-mono text-xs font-bold text-foreground uppercase tracking-wider">
              <Palette className="h-4 w-4 text-primary" />
              <span>Appearance & Theme</span>
            </div>

            <div className="flex items-center justify-between gap-4 font-mono text-xs">
              <div className="space-y-1">
                <Label className="text-foreground font-semibold">Interface Theme</Label>
                <p className="text-[11px] text-muted-foreground">
                  Select Light, Dark, or sync with System preferences
                </p>
              </div>
              <ThemeToggle variant="segmented" />
            </div>
          </Card>

          {/* User Profile Card */}
          <Card className="p-6 border-border bg-card rounded-[19px] space-y-5 shadow-lg">
            <div className="flex items-center gap-2 border-b border-border pb-3 font-mono text-xs font-bold text-foreground uppercase tracking-wider">
              <User className="h-4 w-4 text-primary" />
              <span>User Profile Details</span>
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div className="space-y-1.5">
                <Label className="text-muted-foreground">Full Name</Label>
                <Input
                  value={user?.name || ""}
                  disabled
                  className="bg-background border-border text-foreground cursor-not-allowed h-11"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-muted-foreground">Email Address</Label>
                <Input
                  value={user?.email || ""}
                  disabled
                  className="bg-background border-border text-foreground cursor-not-allowed h-11"
                />
              </div>
            </div>
          </Card>

          {/* Pipeline Defaults Card */}
          <Card className="p-6 border-border bg-card rounded-[19px] space-y-5 shadow-lg">
            <div className="flex items-center gap-2 border-b border-border pb-3 font-mono text-xs font-bold text-foreground uppercase tracking-wider">
              <Sliders className="h-4 w-4 text-primary" />
              <span>Pipeline Defaults</span>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs text-foreground">Default Skill Level</Label>
                <Select
                  value={settings.default_level}
                  onChange={(e) =>
                    setSettingsState({
                      ...settings,
                      default_level: e.target.value as any,
                    })
                  }
                  className="bg-background border-border text-foreground h-11"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-foreground">Default Language</Label>
                <Select
                  value={settings.default_language}
                  onChange={(e) =>
                    setSettingsState({
                      ...settings,
                      default_language: e.target.value,
                    })
                  }
                  className="bg-background border-border text-foreground h-11"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Spanish">Spanish</option>
                </Select>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between gap-4 font-mono text-xs">
                <div className="space-y-1">
                  <Label className="text-foreground font-semibold flex items-center gap-1.5">
                    <Bell className="h-3.5 w-3.5 text-primary" /> Audio Notifications
                  </Label>
                  <p className="text-[11px] text-muted-foreground font-sans">
                    Play completion chime sound when roadmap pipeline finishes
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      playTingSound();
                      toast.info("Playing test completion chime...");
                    }}
                    className="h-9 px-3 text-xs font-mono border-border bg-background"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-primary mr-1" /> Test Sound
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const nextVal = !(settings.audio_notifications ?? true);
                      const updated = { ...settings, audio_notifications: nextVal };
                      setSettingsState(updated);
                      saveSettings(updated);
                      toast.success(`Audio notifications ${nextVal ? "enabled" : "disabled"}`);
                    }}
                    className={`h-9 px-3 font-mono text-xs rounded-full border ${
                      (settings.audio_notifications ?? true)
                        ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                        : "bg-muted text-muted-foreground border-border"
                    }`}
                  >
                    {(settings.audio_notifications ?? true) ? (
                      <span className="flex items-center gap-1">
                        <Volume2 className="h-3.5 w-3.5" /> ON
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <VolumeX className="h-3.5 w-3.5" /> OFF
                      </span>
                    )}
                  </Button>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  onClick={handleSaveDefaults}
                  className="w-full h-11 rounded-[14px] aether-btn-primary font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_16px_rgba(212,61,23,0.3)]"
                >
                  <Save className="h-4 w-4 text-primary-foreground" />
                  <span>Save Preferences</span>
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-6 space-y-6">
          {/* LLM Credentials Card */}
          <Card className="p-6 border-border bg-card rounded-[19px] space-y-5 shadow-lg">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                <Key className="h-4 w-4 text-primary" />
                <span>LLM Credentials & Endpoint</span>
              </div>
              <Badge
                className={
                  settings.llm.validated
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 font-mono text-[10px]"
                    : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 font-mono text-[10px]"
                }
              >
                {settings.llm.validated ? "VALIDATED" : "NOT VALIDATED"}
              </Badge>
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div className="space-y-1.5">
                <Label className="text-foreground">OpenAI API Key</Label>
                <Input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="bg-background border-border text-foreground focus:border-primary h-11"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-foreground">Base URL</Label>
                <Input
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                  className="bg-background border-border text-foreground focus:border-primary h-11"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-foreground">Model Name</Label>
                <Input
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="gpt-4o"
                  className="bg-background border-border text-foreground focus:border-primary h-11"
                />
              </div>

              <div className="pt-2">
                <Button
                  onClick={handleValidateCredentials}
                  disabled={isValidating}
                  className="w-full h-11 rounded-[14px] aether-btn-primary font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_24px_rgba(212,61,23,0.35)]"
                >
                  {isValidating ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4 text-primary-foreground" />
                      <span>Validate & Save Credentials</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
