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
import { Terminal, ArrowRight, Sparkles, Lock, Mail } from "lucide-react";
import { toast } from "sonner";

const signinSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type SigninForm = z.infer<typeof signinSchema>;

export const Signin: React.FC = () => {
  const { signin } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SigninForm>({
    resolver: zodResolver(signinSchema),
  });

  const onSubmit = async (data: SigninForm) => {
    setIsLoading(true);
    try {
      await new Promise((res) => setTimeout(res, 500));
      signin(data.email, undefined);
      toast.success("Welcome back! Signed in successfully.");
      navigate("/app/generate");
    } catch {
      toast.error("Failed to sign in. Please try again.");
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
                ROADMAP AI ENGINE
              </span>
            </div>
          </Link>

          <div className="space-y-4 my-12 z-10">
            <h2 className="text-3xl font-extrabold text-foreground font-sans tracking-tight">
              Build personalized AI learning paths in seconds.
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Pathy discovers YouTube creators, validates community reviews, and compiles topic-by-topic roadmap modules with direct video resources.
            </p>
          </div>

          <div className="space-y-2 z-10 pt-6 border-t border-border text-xs font-mono text-muted-foreground">
            <p className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Multi-Agent Research & Ranking Engine</span>
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12 bg-background">
          <Card className="w-full max-w-md border-border bg-card p-8 shadow-xl space-y-6 rounded-[19px]">
            <div className="space-y-1">
              <h3 className="text-2xl font-bold text-foreground">Sign in to your account</h3>
              <p className="text-xs text-muted-foreground">
                Enter any email and password to start creating AI roadmaps.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="developer@example.com"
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

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full aether-btn-primary py-5 h-12 shadow-[0_4px_24px_rgba(212,61,23,0.35)]"
              >
                {isLoading ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <span>Sign In</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                )}
              </Button>
            </form>

            <div className="text-center font-sans text-xs text-muted-foreground pt-2 border-t border-border">
              Don't have an account?{" "}
              <Link to="/signup" className="text-primary font-semibold hover:underline">
                Create an account
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
