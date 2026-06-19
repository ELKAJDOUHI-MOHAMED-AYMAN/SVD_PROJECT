import { Layout } from "@/components/layout/Layout";
import { Link } from "react-router-dom";
import {
  BookOpen, Calculator, Grid3X3, Sigma, ArrowRight, Info, CheckCircle,
  Users, Clock, UtensilsCrossed, Brain, Zap, BarChart3, Sparkles,
  FileText, Code, Layers, Play, Settings, Database, TrendingUp, Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const platformFeatures = [
  {
    icon: Users,
    title: "Customer Analysis",
    description: "Analyze customer visit patterns across different days of the week",
    path: "/option1",
    color: "blue",
  },
  {
    icon: Clock,
    title: "Peak Hours Analysis",
    description: "Identify busy hours and optimize staff scheduling",
    path: "/option2",
    color: "green",
  },
  {
    icon: UtensilsCrossed,
    title: "Menu Insights",
    description: "Understand customer preferences and personalize recommendations",
    path: "/option3",
    color: "orange",
  },
  {
    icon: Brain,
    title: "AI Predictions",
    description: "LSTM neural network for next week attendance forecasting",
    path: "/predictions",
    color: "purple",
  },
];

const workflowSteps = [
  { step: 1, title: "Import Data", description: "Upload your CSV or use demo data" },
  { step: 2, title: "SVD Analysis", description: "System decomposes your matrix" },
  { step: 3, title: "Discover Patterns", description: "View detected behavioral patterns" },
  { step: 4, title: "Visualizations", description: "Interactive charts and heatmaps" },
  { step: 5, title: "Recommendations", description: "AI-powered actionable insights" },
];

export default function Docs() {
  return (
    <Layout>
      <div className="container py-12 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <BookOpen className="h-4 w-4" />
            Documentation
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Platform <span className="gradient-text">Documentation</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Everything you need to understand and use SVD Restaurant Analytics effectively
          </p>
        </div>

        {/* Quick Navigation */}
        <div className="grid md:grid-cols-4 gap-4 mb-16">
          {[
            { icon: Zap, label: "Quick Start", href: "#quick-start" },
            { icon: Layers, label: "Features", href: "#features" },
            { icon: Calculator, label: "SVD Math", href: "#svd-math" },
            { icon: Code, label: "API", href: "#api" },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={cn(
                "p-4 rounded-xl border border-border/50 bg-card/50",
                "hover:border-primary/50 hover:bg-primary/5 transition-all",
                "flex items-center gap-3"
              )}
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <item.icon className="h-5 w-5 text-primary" />
              </div>
              <span className="font-medium">{item.label}</span>
            </a>
          ))}
        </div>

        <div className="space-y-16">
          {/* Quick Start Section */}
          <section id="quick-start" className="scroll-mt-20">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              Quick Start Guide
            </h2>

            <div className="glass-card p-8 rounded-2xl border mb-8">
              <h3 className="text-xl font-semibold mb-6">5-Step Workflow</h3>
              <div className="grid md:grid-cols-5 gap-4">
                {workflowSteps.map((item, idx) => (
                  <div key={item.step} className="relative">
                    <div className="text-center">
                      <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mx-auto mb-3">
                        {item.step}
                      </div>
                      <h4 className="font-semibold text-sm mb-1">{item.title}</h4>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    {idx < workflowSteps.length - 1 && (
                      <ArrowRight className="hidden md:block absolute top-5 -right-4 h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center">
              <Button asChild size="lg" className="bg-gradient-to-r from-primary to-primary/80">
                <Link to="/analyze">
                  <Play className="h-4 w-4 mr-2" />
                  Start Your First Analysis
                </Link>
              </Button>
            </div>
          </section>

          {/* Features Section */}
          <section id="features" className="scroll-mt-20">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-secondary/20 flex items-center justify-center">
                <Layers className="h-5 w-5 text-secondary" />
              </div>
              Platform Features
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              {platformFeatures.map((feature) => (
                <Link
                  key={feature.title}
                  to={feature.path}
                  className={cn(
                    "group glass-card p-6 rounded-2xl border",
                    "hover:border-primary/50 hover:shadow-lg transition-all"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center mb-4",
                    feature.color === "blue" && "bg-blue-500/10 text-blue-500",
                    feature.color === "green" && "bg-green-500/10 text-green-500",
                    feature.color === "orange" && "bg-orange-500/10 text-orange-500",
                    feature.color === "purple" && "bg-purple-500/10 text-purple-500"
                  )}>
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* SVD Mathematics Section */}
          <section id="svd-math" className="scroll-mt-20">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
                <Calculator className="h-5 w-5 text-accent" />
              </div>
              SVD Mathematics
            </h2>

            <div className="space-y-8">
              {/* Intro */}
              <div className="glass-card p-8 rounded-2xl border">
                <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">1</span>
                  What is SVD?
                </h3>
                <div className="space-y-4 text-muted-foreground">
                  <p>
                    The <strong className="text-foreground">Singular Value Decomposition</strong> (SVD) is a matrix factorization
                    that decomposes any matrix A of dimension m×n into three matrices:
                  </p>
                  <div className="bg-background/50 p-6 rounded-xl border border-border/50 text-center">
                    <p className="font-mono text-2xl mb-4">
                      <span className="text-primary font-bold">A</span>
                      <span className="mx-2">=</span>
                      <span className="text-secondary font-bold">U</span>
                      <span className="mx-2">×</span>
                      <span className="text-accent font-bold">Σ</span>
                      <span className="mx-2">×</span>
                      <span className="text-primary font-bold">V<sup>T</sup></span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      where U is m×k, Σ is k×k diagonal, and V<sup>T</sup> is k×n
                    </p>
                  </div>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">A</div>
                      <span>Original data matrix (e.g., customers × days)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-secondary/20 text-secondary flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">U</div>
                      <span>Left singular vectors: row representation in pattern space</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">Σ</div>
                      <span>Diagonal matrix of singular values σ₁ ≥ σ₂ ≥ ... ≥ σₖ</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">V</div>
                      <span>Right singular vectors: column representation in pattern space</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Example */}
              <div className="glass-card p-8 rounded-2xl border">
                <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-sm">2</span>
                  Concrete Example
                </h3>
                <div className="space-y-6">
                  <p className="text-muted-foreground">
                    Let's take a simple 3×4 matrix representing visits from 3 customers over 4 days:
                  </p>

                  <div className="bg-background/50 p-6 rounded-xl border border-border/50">
                    <div className="flex items-center gap-2 mb-4">
                      <Grid3X3 className="h-5 w-5 text-primary" />
                      <h4 className="font-semibold">Matrix A (Customers × Days)</h4>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="mx-auto text-center">
                        <thead>
                          <tr>
                            <th className="p-2"></th>
                            <th className="p-2 text-sm text-muted-foreground">Mon</th>
                            <th className="p-2 text-sm text-muted-foreground">Tue</th>
                            <th className="p-2 text-sm text-muted-foreground">Sat</th>
                            <th className="p-2 text-sm text-muted-foreground">Sun</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="p-2 text-sm text-muted-foreground">Ahmed</td>
                            <td className="p-2 w-12 h-12 bg-primary/20 rounded font-mono">2</td>
                            <td className="p-2 w-12 h-12 bg-primary/20 rounded font-mono">2</td>
                            <td className="p-2 w-12 h-12 bg-primary/5 rounded font-mono">0</td>
                            <td className="p-2 w-12 h-12 bg-primary/5 rounded font-mono">0</td>
                          </tr>
                          <tr>
                            <td className="p-2 text-sm text-muted-foreground">Sara</td>
                            <td className="p-2 w-12 h-12 bg-secondary/5 rounded font-mono">0</td>
                            <td className="p-2 w-12 h-12 bg-secondary/5 rounded font-mono">0</td>
                            <td className="p-2 w-12 h-12 bg-secondary/20 rounded font-mono">2</td>
                            <td className="p-2 w-12 h-12 bg-secondary/30 rounded font-mono">3</td>
                          </tr>
                          <tr>
                            <td className="p-2 text-sm text-muted-foreground">Mohamed</td>
                            <td className="p-2 w-12 h-12 bg-primary/10 rounded font-mono">1</td>
                            <td className="p-2 w-12 h-12 bg-primary/10 rounded font-mono">1</td>
                            <td className="p-2 w-12 h-12 bg-secondary/5 rounded font-mono">0</td>
                            <td className="p-2 w-12 h-12 bg-secondary/5 rounded font-mono">0</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-secondary/5 border border-secondary/20">
                      <h4 className="font-semibold text-secondary mb-2">Matrix U</h4>
                      <p className="text-sm text-muted-foreground">Customer positions in pattern space</p>
                      <div className="mt-2 font-mono text-xs">
                        Ahmed: [0.71, 0.00]<br />
                        Sara: [0.00, 1.00]<br />
                        Mohamed: [0.71, 0.00]
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-accent/5 border border-accent/20">
                      <h4 className="font-semibold text-accent mb-2">Values Σ</h4>
                      <p className="text-sm text-muted-foreground">Pattern importance</p>
                      <div className="mt-2 font-mono text-xs">
                        σ₁ = 3.61 (weekday)<br />
                        σ₂ = 3.16 (weekend)
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                      <h4 className="font-semibold text-primary mb-2">Matrix V<sup>T</sup></h4>
                      <p className="text-sm text-muted-foreground">Day positions in space</p>
                      <div className="mt-2 font-mono text-xs">
                        Mon: [0.71, 0.00]<br />
                        Tue: [0.71, 0.00]<br />
                        Sat: [0.00, 0.55]<br />
                        Sun: [0.00, 0.83]
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Variance */}
              <div className="glass-card p-8 rounded-2xl border">
                <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-sm">3</span>
                  Variance Explained
                </h3>
                <div className="space-y-4 text-muted-foreground">
                  <p>
                    The singular values σᵢ indicate how much each pattern contributes to explaining the data.
                    The variance explained by each pattern is calculated as:
                  </p>

                  <div className="bg-background/50 p-6 rounded-xl border border-border/50 text-center">
                    <p className="font-mono text-lg mb-4">
                      Variance(k) = σₖ² / Σᵢ σᵢ² × 100%
                    </p>
                  </div>

                  <div className="flex items-start gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-foreground">The 90% Rule</p>
                      <p className="text-sm">
                        We typically choose k such that cumulative variance reaches 90%.
                        This reduces dimensionality while preserving essential information.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reconstruction */}
              <div className="glass-card p-8 rounded-2xl border">
                <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">4</span>
                  Value Reconstruction
                </h3>
                <div className="space-y-4 text-muted-foreground">
                  <p>
                    To reconstruct value A[i,j] with k patterns:
                  </p>

                  <div className="bg-background/50 p-6 rounded-xl border border-border/50 text-center">
                    <p className="font-mono text-lg mb-4">
                      Â[i,j] = Σₖ Uᵢₖ × σₖ × Vⱼₖ
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-secondary/5 border border-secondary/20">
                    <p className="font-medium text-foreground mb-2">Example: Reconstruction of A[Ahmed, Monday]</p>
                    <p className="text-sm font-mono">
                      Â[Ahmed, Mon] = U[Ahmed,1] × σ₁ × V[Mon,1]<br />
                      = 0.71 × 3.61 × 0.71<br />
                      = <strong>1.82 ≈ 2</strong> ✓
                    </p>
                  </div>
                </div>
              </div>

              {/* Frobenius Error */}
              <div className="glass-card p-8 rounded-2xl border">
                <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-sm">5</span>
                  Frobenius Error
                </h3>
                <div className="space-y-4 text-muted-foreground">
                  <p>
                    The Frobenius error measures the quality of k-term approximation:
                  </p>

                  <div className="bg-background/50 p-6 rounded-xl border border-border/50 text-center">
                    <p className="font-mono text-lg mb-4">
                      ||A - Âₖ||_F = √(Σᵢ₍ₖ₊₁₎ σᵢ²)
                    </p>
                  </div>

                  <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/5 border border-accent/20">
                    <Sigma className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-foreground">Interpretation</p>
                      <p className="text-sm">
                        The lower the error, the more faithful the approximation.
                        The choice of k is a trade-off between simplicity (few patterns) and precision.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* API Section */}
          <section id="api" className="scroll-mt-20">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Code className="h-5 w-5 text-purple-500" />
              </div>
              API Reference
            </h2>

            <div className="space-y-4">
              {[
                { method: "POST", endpoint: "/api/analyze/option1", description: "Analyze Customers × Days matrix" },
                { method: "POST", endpoint: "/api/analyze/option2", description: "Analyze Days × Hours matrix" },
                { method: "POST", endpoint: "/api/analyze/option3", description: "Analyze Dishes × Customers matrix" },
                { method: "POST", endpoint: "/api/lstm/predict", description: "LSTM next week prediction" },
                { method: "GET", endpoint: "/api/demo/{option}", description: "Get demo data for option 1, 2, or 3" },
              ].map((api) => (
                <div key={api.endpoint} className="p-4 rounded-xl border border-border/50 bg-card/50 flex items-center gap-4">
                  <span className={cn(
                    "px-2 py-1 rounded text-xs font-mono font-bold",
                    api.method === "GET" ? "bg-green-500/20 text-green-500" : "bg-blue-500/20 text-blue-500"
                  )}>
                    {api.method}
                  </span>
                  <code className="font-mono text-sm flex-1">{api.endpoint}</code>
                  <span className="text-sm text-muted-foreground hidden md:block">{api.description}</span>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <div className="text-center glass-card p-8 rounded-2xl border">
            <h3 className="text-2xl font-bold mb-4">Ready to Get Started?</h3>
            <p className="text-muted-foreground mb-6">
              Put these concepts into practice with your own restaurant data
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="bg-gradient-to-r from-primary to-primary/80">
                <Link to="/analyze">
                  Start Analysis
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/faq">
                  View FAQ
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
