import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "../context/AuthContext";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Terminal, ArrowRight, CheckCircle2, Lock, Mail, User } from "lucide-react";
import { toast } from "sonner";

const signupSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm password is required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SignupForm = z.infer<typeof signupSchema>;

export const Signup: React.FC = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupForm) => {
    setIsLoading(true);
    try {
      await new Promise((res) => setTimeout(res, 500));
      signup(data.name, data.email);
      toast.success("Account created successfully! Welcome to Pathy AI.");
      navigate("/app/generate");
    } catch {
      toast.error("Failed to create account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground font-sans selection:bg-primary/30">
      <div className="grid w-full grid-cols-1 lg:grid-cols-12 min-h-screen">
        <div className="lg:col-span-5 relative flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-border bg-card p-8 lg:p-12 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_0%_0%,rgba(212,61,23,0.18),transparent)] pointer-events-none" />

          <Link to="/" className="flex items-center gap-3 font-bold tracking-wider z-10">
            <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-primary text-primary-foreground font-black shadow-[0_0_16px_rgba(212,61,23,0.4)]">
              <Terminal className="h-6 w-6" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-mono text-base font-extrabold text-foreground">
                AETHER PIPELINE
              </span>
              <span className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">
                PATHY ROADMAP AI
              </span>
            </div>
          </Link>

          <div className="my-12 space-y-6 z-10">
            <h2 className="text-2xl lg:text-3xl font-extrabold text-foreground tracking-tight leading-tight">
              Start Generating Custom Engineering Pathways
            </h2>

            <div className="space-y-4 font-mono text-xs text-foreground">
              <div className="flex items-start gap-3">
                <div className="h-5 w-5 rounded bg-accent text-accent-foreground flex items-center justify-center shrink-0 border border-primary/30">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                </div>
                <span>Free account with full pipeline access</span>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-5 w-5 rounded bg-accent text-accent-foreground flex items-center justify-center shrink-0 border border-primary/30">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                </div>
                <span>Export clean Markdown and JSON outputs anytime</span>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-5 w-5 rounded bg-accent text-accent-foreground flex items-center justify-center shrink-0 border border-primary/30">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                </div>
                <span>Save and manage unlimited custom roadmaps</span>
              </div>
            </div>
          </div>

          <p className="text-xs font-mono text-muted-foreground z-10">
            Aether Pipeline System • FastAPI + AgentOS Compatible
          </p>
        </div>

        <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12 bg-background">
          <Card className="w-full max-w-md border-border bg-card p-8 shadow-xl space-y-6 rounded-[19px]">
            <div className="space-y-1">
              <h3 className="text-2xl font-bold text-foreground">Create your account</h3>
              <p className="text-xs text-muted-foreground">
                Join Aether Pipeline to build personalized engineering learning paths.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-foreground">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="name"
                    placeholder="Alex Chen"
                    {...register("name")}
                    className="pl-9 bg-background border-border text-foreground focus:border-primary focus:ring-1 focus:ring-primary rounded-[12px] h-11"
                  />
                </div>
                {errors.name && (
                  <p className="text-xs text-destructive font-mono">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="alex@example.com"
                    {...register("email")}
                    className="pl-9 bg-background border-border text-foreground focus:border-primary focus:ring-1 focus:ring-primary rounded-[12px] h-11"
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-destructive font-mono">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-foreground">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    {...register("password")}
                    className="pl-9 bg-background border-border text-foreground focus:border-primary focus:ring-1 focus:ring-primary rounded-[12px] h-11"
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-destructive font-mono">{errors.password.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-foreground">Confirm Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    {...register("confirmPassword")}
                    className="pl-9 bg-background border-border text-foreground focus:border-primary focus:ring-1 focus:ring-primary rounded-[12px] h-11"
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-destructive font-mono">{errors.confirmPassword.message}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full aether-btn-primary py-5 h-12 shadow-[0_4px_24px_rgba(212,61,23,0.35)] cursor-pointer"
              >
                {isLoading ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <span>Create Account</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                )}
              </Button>
            </form>

            <div className="text-center font-sans text-xs text-muted-foreground pt-2 border-t border-border">
              Already have an account?{" "}
              <Link to="/signin" className="text-primary font-semibold hover:underline">
                Sign in
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
