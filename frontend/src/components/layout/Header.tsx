import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChartColumn, Menu, X, Moon, Sun, Play, BookOpen, HelpCircle, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/docs", label: "Docs", icon: BookOpen, isPro: true },
  { to: "/faq", label: "FAQ", icon: HelpCircle, isPro: true },
  { to: "/about", label: "About", icon: Users, isPro: true },
];

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    setIsDark(!isDark);
    if (!isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-bg-primary">
            <ChartColumn className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="hidden font-bold text-lg sm:inline-block">
            SVD Restaurant Analytics
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${location.pathname === link.to
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
            >
              {link.label}
              {link.isPro && (
                <Badge variant="secondary" className="h-5 px-1.5 text-[10px] bg-gradient-to-r from-purple-500/10 to-pink-500/10 text-purple-500 border-purple-200/50">
                  PRO
                </Badge>
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="rounded-full"
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          {/* Start Analysis Button - Desktop */}
          <Button
            onClick={() => navigate("/analyze")}
            className="hidden md:flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300"
          >
            <Play className="h-4 w-4" />
            Start Analysis
          </Button>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border/40 bg-background animate-fade-in">
          <nav className="container py-4 flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-between ${location.pathname === link.to
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
              >
                <span>{link.label}</span>
                {link.isPro && (
                  <Badge variant="secondary" className="h-5 px-1.5 text-[10px] bg-gradient-to-r from-purple-500/10 to-pink-500/10 text-purple-500 border-purple-200/50">
                    PRO
                  </Badge>
                )}
              </Link>
            ))}
            {/* Start Analysis Button - Mobile */}
            <Button
              onClick={() => {
                navigate("/analyze");
                setMobileMenuOpen(false);
              }}
              className="mt-2 flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-primary/80"
            >
              <Play className="h-4 w-4" />
              Start Analysis
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
