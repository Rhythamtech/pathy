import React, { useState } from "react";
import { Key, ShieldCheck, X } from "lucide-react";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { getSettings, saveSettings, validateLlmCredentials } from "../lib/mock/settings";

interface ApiCredentialsModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const ApiCredentialsModal: React.FC<ApiCredentialsModalProps> = ({ onClose, onSuccess }) => {
  const currentSettings = getSettings();
  const [apiKey, setApiKey] = useState(currentSettings.llm.api_key === "sk-pathy-mock-key-8888" ? "" : currentSettings.llm.api_key);
  const [baseUrl, setBaseUrl] = useState(currentSettings.llm.base_url);
  const [modelName, setModelName] = useState(currentSettings.llm.model_name);
  const [isValidating, setIsValidating] = useState(false);

  const handleValidateCredentials = async () => {
    setIsValidating(true);
    try {
      const res = await validateLlmCredentials(apiKey, baseUrl, modelName);
      if (res.success) {
        const updated = {
          ...currentSettings,
          llm: {
            api_key: apiKey,
            base_url: baseUrl,
            model_name: modelName,
            validated: true,
          },
        };
        saveSettings(updated);
        toast.success(res.message || "LLM credentials validated & saved!");
        onSuccess();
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="bg-card w-full max-w-md p-6 rounded-[19px] shadow-2xl border border-border space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Key className="h-5 w-5 text-primary" />
          <h2 className="font-mono text-sm font-bold text-foreground uppercase tracking-wider">
            API Credentials Required
          </h2>
        </div>

        <p className="text-xs text-muted-foreground">
          Please provide your LLM API credentials to generate a roadmap. These will be saved securely in your browser settings.
        </p>

        <div className="space-y-4 font-mono text-xs">
          <div className="space-y-1.5">
            <Label className="text-foreground">API Key</Label>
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
                  <span>Validate & Continue</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
