import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import {
  Users,
  Clock,
  UtensilsCrossed,
  ArrowRight,
  BarChart3,
  Sparkles,
  TrendingUp,
  Lightbulb,
  ChartColumn,
  Brain,
  Layers,
  Zap,
  Play,
  Star
} from "lucide-react";
import { cn } from "@/lib/utils";

const options = [
  {
    id: 1,
    title: "Clients × Days",
    subtitle: "Customer Segmentation",
    description: "Discover your customers' visit patterns. Identify weekday vs weekend clients for targeted offers.",
    icon: Users,
    color: "primary",
    patterns: ["💼 Weekday Clients", "🎉 Weekend Clients"],
    href: "/option1",
  },
  {
    id: 2,
    title: "Days × Hours",
    subtitle: "Staff Planning",
    description: "Analyze peak hours and daily load. Optimize schedules and identify rush periods.",
    icon: Clock,
    color: "secondary",
    patterns: ["☀️ Lunch Rush", "🌙 Dinner Rush"],
    href: "/option2",
  },
  {
    id: 3,
    title: "Dishes × Clients",
    subtitle: "Menu Recommendations",
    description: "Understand culinary preferences. Personalize recommendations and optimize your menu.",
    icon: UtensilsCrossed,
    color: "accent",
    patterns: ["🥗 Healthy", "🥩 Carnivore", "🍰 Gourmand"],
    href: "/option3",
  },
];

const features = [
  {
    icon: BarChart3,
    title: "Advanced Analysis",
    description: "SVD algorithm to detect hidden patterns in your data",
  },
  {
    icon: TrendingUp,
    title: "AI Predictions",
    description: "LSTM neural networks forecast next week's attendance",
  },
  {
    icon: Lightbulb,
    title: "Smart Recommendations",
    description: "Personalized suggestions to improve your business",
  },
];

// Simple 3D Restaurant Visual
function RestaurantHeroVisual() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Ambient glow */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-80 h-80 bg-gradient-to-br from-primary/20 via-secondary/10 to-accent/20 rounded-full blur-3xl animate-pulse" />
      </div>

      {/* 3D Restaurant Scene */}
      <div className="relative perspective-1000">
        <div className="relative transform-style-3d animate-float">

          {/* Main 3D Plate/Dish */}
          <div className="relative w-72 h-72">
            {/* Plate shadow */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-56 h-8 bg-black/20 rounded-full blur-xl" />

            {/* Plate base */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-64 h-64 rounded-full bg-gradient-to-br from-white via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-800 dark:to-gray-900 shadow-2xl border-4 border-white/50 dark:border-gray-600/50">
                {/* Inner plate ring */}
                <div className="absolute inset-4 rounded-full border-2 border-gray-200/50 dark:border-gray-600/30" />

                {/* Center content - Restaurant icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    {/* Glowing center */}
                    <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl scale-150" />

                    {/* Icon container */}
                    <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-primary via-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/30">
                      <UtensilsCrossed className="h-12 w-12 text-white" />
                    </div>

                    {/* Orbiting elements */}
                    
                  </div>
                </div>
              </div>
            </div>

            
          </div>
        </div>
      </div>
    </div>
  );
}



export default function Index() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-bg-hero" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,hsl(var(--secondary)/0.1),transparent_50%)]" />

        <div className="container relative py-20 md:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left side - Text */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium animate-fade-up">
                <Sparkles className="h-4 w-4" />
                AI-Powered Restaurant Analytics
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight animate-fade-up" style={{ animationDelay: "0.1s" }}>
                SVD Restaurant{" "}
                <span className="gradient-text">Analytics</span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground max-w-xl animate-fade-up" style={{ animationDelay: "0.2s" }}>
                Discover hidden patterns in your restaurant data using
                <strong className="text-foreground"> Singular Value Decomposition (SVD)</strong> and
                <strong className="text-foreground"> LSTM neural networks</strong>.
                Make smarter decisions with advanced analytics.
              </p>

              <div className="flex flex-col sm:flex-row items-start gap-4 pt-4 animate-fade-up" style={{ animationDelay: "0.3s" }}>
                <Button asChild size="lg" className="bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/25">
                  <Link to="/analyze">
                    <Play className="h-4 w-4 mr-2" />
                    Start Analysis
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/docs">
                    Learn How It Works
                  </Link>
                </Button>
              </div>

              {/* Quick stats */}
              <div className="flex gap-8 pt-6 animate-fade-up" style={{ animationDelay: "0.4s" }}>
                <div>
                  <p className="text-2xl font-bold text-primary">3</p>
                  <p className="text-sm text-muted-foreground">Analysis Types</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-secondary">SVD</p>
                  <p className="text-sm text-muted-foreground">Core Algorithm</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-accent">AI</p>
                  <p className="text-sm text-muted-foreground">Predictions</p>
                </div>
              </div>
            </div>

            {/* Right side - 3D Visual */}
            <div className="h-[400px] lg:h-[500px] animate-fade-up" style={{ animationDelay: "0.3s" }}>
              <RestaurantHeroVisual />
            </div>
          </div>
        </div>
      </section>

      {/* Options Section */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
              <Layers className="h-4 w-4" />
              Analysis Options
            </div>
            <h2 className="text-3xl font-bold mb-4">Choose Your Analysis</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Three dimensions of analysis to understand your business from every angle
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {options.map((option, index) => (
              <Link
                key={option.id}
                to={option.href}
                className="group glass-card glass-card-hover p-6 rounded-2xl border animate-fade-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 ${option.color === "primary" ? "bg-primary/10 text-primary" :
                  option.color === "secondary" ? "bg-secondary/10 text-secondary" :
                    "bg-accent/10 text-accent"
                  }`}>
                  <option.icon className="h-7 w-7" />
                </div>

                <div className="mb-4">
                  <p className={`text-sm font-medium mb-1 ${option.color === "primary" ? "text-primary" :
                    option.color === "secondary" ? "text-secondary" :
                      "text-accent"
                    }`}>
                    Option {option.id}
                  </p>
                  <h3 className="text-xl font-bold mb-1">{option.title}</h3>
                  <p className="text-sm text-muted-foreground">{option.subtitle}</p>
                </div>

                <p className="text-sm text-muted-foreground mb-4">
                  {option.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {option.patterns.map((pattern) => (
                    <span
                      key={pattern}
                      className="px-2 py-1 rounded-full bg-muted text-xs font-medium"
                    >
                      {pattern}
                    </span>
                  ))}
                </div>

                <div className="flex items-center text-sm font-medium text-primary group-hover:gap-3 gap-2 transition-all">
                  Analyze
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container">
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="text-center animate-fade-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SVD Explanation Section */}
      <section className="py-20 bg-muted/30">
        <div className="container max-w-4xl">
          <div className="glass-card p-8 md:p-12 rounded-2xl border">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
                <Brain className="h-4 w-4" />
                The Mathematics
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-4">
                What is SVD?
              </h2>
              <p className="text-muted-foreground">
                Singular Value Decomposition explained simply
              </p>
            </div>

            <div className="space-y-6 text-muted-foreground">
              <p>
                <strong className="text-foreground">SVD (Singular Value Decomposition)</strong> is a powerful mathematical technique
                that decomposes a data matrix into three components:
                <strong className="text-foreground"> U, Σ (Sigma), and V</strong>.
              </p>

              <div className="bg-background/50 p-6 rounded-xl border border-border/50 font-mono text-center text-lg">
                <span className="text-primary">A</span> =
                <span className="text-secondary"> U</span> ×
                <span className="text-accent"> Σ</span> ×
                <span className="text-primary"> Vᵀ</span>
              </div>

              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-secondary/20 text-secondary flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">U</span>
                  <span>Represents the <strong className="text-foreground">rows</strong> (customers, days...) in pattern space</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">Σ</span>
                  <span>Contains <strong className="text-foreground">singular values</strong> indicating each pattern's importance</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">V</span>
                  <span>Represents the <strong className="text-foreground">columns</strong> (days, hours...) in pattern space</span>
                </li>
              </ul>

              <p>
                By keeping only the <strong className="text-foreground">top k patterns</strong>,
                we reduce complexity while preserving the essential information.
              </p>
            </div>

            <div className="mt-8 text-center">
              <Button asChild size="lg">
                <Link to="/docs">
                  Read Full Documentation
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container max-w-4xl">
          <div className="glass-card p-12 rounded-3xl border text-center bg-gradient-to-br from-primary/5 via-transparent to-secondary/5">
            <Zap className="h-12 w-12 text-primary mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-4">Ready to Optimize Your Restaurant?</h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Start analyzing your data today and discover insights that will transform your business.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/25">
                <Link to="/analyze">
                  <Play className="h-4 w-4 mr-2" />
                  Start Free Analysis
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/about">
                  Learn About Us
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
