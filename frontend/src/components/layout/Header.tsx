import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import { useAuth } from "../../context/AuthContext";
import { ThemeToggle } from "../ThemeToggle";
import { User, LogOut, LogIn, UserPlus } from "lucide-react";

export function Header() {
  const { user, signout } = useAuth();
  const isAuthenticated = Boolean(user);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="container flex h-14 max-w-5xl mx-auto items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2 group font-mono font-bold text-primary tracking-wider">
          PATHY ROADMAP AI
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted border border-border text-xs text-foreground font-medium">
                <User className="w-3.5 h-3.5 text-primary" />
                <span className="max-w-[120px] truncate">{user?.email}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={signout} className="gap-2 text-xs text-muted-foreground hover:text-foreground">
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </div>
          ) : (
            <>
              <Link to="/signin">
                <Button variant="ghost" size="sm" className="gap-2 text-foreground">
                  <LogIn className="h-4 w-4" />
                  Sign In
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" className="gap-2 aether-btn-primary font-bold">
                  <UserPlus className="h-4 w-4" />
                  Sign Up
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
