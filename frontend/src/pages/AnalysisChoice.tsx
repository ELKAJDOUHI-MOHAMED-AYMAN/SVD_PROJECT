import { Layout } from "@/components/layout/Layout";
import { useNavigate } from "react-router-dom";
import {
  Users, Clock, UtensilsCrossed, ArrowRight,
  TrendingUp, UserCheck, Calendar, BarChart3,
  ChefHat, Heart, Sparkles, Brain, Zap, LineChart,
  Target, Activity, Layers
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalysisCardProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  description: string;
  features: { icon: React.ReactNode; text: string }[];
  ctaText: string;
  onClick: () => void;
  gradient: string;
  iconBg: string;
  delay: string;
  badge?: string;
  badgeColor?: string;
}

function AnalysisCard({
  icon, title, subtitle, description, features, ctaText, onClick, gradient, iconBg, delay, badge, badgeColor
}: AnalysisCardProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/50",
        "bg-card/50 backdrop-blur-sm",
        "hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10",
        "transition-all duration-500 ease-out",
        "animate-fade-up cursor-pointer"
      )}
      style={{ animationDelay: delay }}
      onClick={onClick}
    >
      {/* Badge */}
      {badge && (
        <div className={cn(
          "absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold",
          badgeColor || "bg-primary/20 text-primary"
        )}>
          {badge}
        </div>
      )}

      {/* Gradient overlay on hover */}
      <div className={cn(
        "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500",
        gradient
      )} />

      {/* Content */}
      <div className="relative p-8 h-full flex flex-col">
        {/* Icon */}
        <div className={cn(
          "w-16 h-16 rounded-2xl flex items-center justify-center mb-6",
          "transition-transform duration-500 group-hover:scale-110",
          iconBg
        )}>
          {icon}
        </div>

        {/* Title & Subtitle */}
        <div className="mb-4">
          <h3 className="text-2xl font-bold mb-1 group-hover:text-primary transition-colors">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">
            {subtitle}
          </p>
        </div>

        {/* Description */}
        <p className="text-muted-foreground mb-6 leading-relaxed">
          {description}
        </p>

        {/* Features */}
        <div className="space-y-3 flex-1">
          {features.map((feature, idx) => (
            <div key={idx} className="flex items-center gap-3 text-sm">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                {feature.icon}
              </div>
              <span>{feature.text}</span>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <button className={cn(
          "mt-8 w-full py-4 px-6 rounded-xl font-semibold",
          "flex items-center justify-center gap-2",
          "bg-primary/10 text-primary border border-primary/20",
          "group-hover:bg-primary group-hover:text-primary-foreground",
          "transition-all duration-300"
        )}>
          {ctaText}
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </button>
      </div>

      {/* Decorative corner */}
      <div className={cn(
        "absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl",
        "opacity-20 group-hover:opacity-40 transition-opacity",
        iconBg
      )} />
    </div>
  );
}

export default function AnalysisChoice() {
  const navigate = useNavigate();

  const basicAnalyses = [
    {
      icon: <Users className="h-8 w-8 text-blue-500" />,
      title: "Customer Attendance",
      subtitle: "Clients × Days",
      description: "Understand your customers' visit patterns and habits to boost loyalty and predict future visits.",
      features: [
        { icon: <UserCheck className="h-4 w-4 text-blue-500" />, text: "Detect loyal vs occasional clients" },
        { icon: <Calendar className="h-4 w-4 text-blue-500" />, text: "Identify weekday vs weekend patterns" },
        { icon: <TrendingUp className="h-4 w-4 text-blue-500" />, text: "Understand customer habits" },
        { icon: <Sparkles className="h-4 w-4 text-blue-500" />, text: "Predict future visits" },
      ],
      ctaText: "Analyze Attendance",
      path: "/option1",
      gradient: "bg-gradient-to-br from-blue-500/10 via-transparent to-transparent",
      iconBg: "bg-blue-500/10",
      delay: "0ms",
    },
    {
      icon: <Clock className="h-8 w-8 text-emerald-500" />,
      title: "Peak Hours & Load",
      subtitle: "Days × Hours",
      description: "Analyze peak hours and daily load to optimize staffing and improve service quality.",
      features: [
        { icon: <BarChart3 className="h-4 w-4 text-emerald-500" />, text: "Lunch vs dinner peaks" },
        { icon: <Users className="h-4 w-4 text-emerald-500" />, text: "Staffing optimization" },
        { icon: <ChefHat className="h-4 w-4 text-emerald-500" />, text: "Kitchen load management" },
        { icon: <TrendingUp className="h-4 w-4 text-emerald-500" />, text: "Revenue forecasting" },
      ],
      ctaText: "Analyze Peak Hours",
      path: "/option2",
      gradient: "bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent",
      iconBg: "bg-emerald-500/10",
      delay: "100ms",
    },
    {
      icon: <UtensilsCrossed className="h-8 w-8 text-orange-500" />,
      title: "Dish Preferences",
      subtitle: "Dishes × Clients",
      description: "Analyze dish preferences and generate personalized recommendations for your customers.",
      features: [
        { icon: <Heart className="h-4 w-4 text-orange-500" />, text: "Customer taste profiles" },
        { icon: <Sparkles className="h-4 w-4 text-orange-500" />, text: "Smart dish recommendations" },
        { icon: <ChefHat className="h-4 w-4 text-orange-500" />, text: "Menu optimization" },
        { icon: <TrendingUp className="h-4 w-4 text-orange-500" />, text: "Revenue per dish insights" },
      ],
      ctaText: "Analyze Preferences",
      path: "/option3",
      gradient: "bg-gradient-to-br from-orange-500/10 via-transparent to-transparent",
      iconBg: "bg-orange-500/10",
      delay: "200ms",
    },
  ];

  const advancedAnalyses = [
    {
      icon: <Brain className="h-8 w-8 text-purple-500" />,
      title: "AI Predictions",
      subtitle: "SVD + LSTM Neural Network",
      description: "Leverage deep learning with SVD dimensionality reduction to predict next week's attendance with high accuracy.",
      features: [
        { icon: <Layers className="h-4 w-4 text-purple-500" />, text: "SVD-based feature extraction" },
        { icon: <Activity className="h-4 w-4 text-purple-500" />, text: "LSTM temporal pattern learning" },
        { icon: <Target className="h-4 w-4 text-purple-500" />, text: "Day-by-day predictions" },
        { icon: <LineChart className="h-4 w-4 text-purple-500" />, text: "Historical trend analysis" },
      ],
      ctaText: "Open AI Predictions",
      path: "/predictions",
      gradient: "bg-gradient-to-br from-purple-500/10 via-pink-500/5 to-transparent",
      iconBg: "bg-gradient-to-br from-purple-500/20 to-pink-500/20",
      delay: "0ms",
      badge: "AI Powered",
      badgeColor: "bg-purple-500/20 text-purple-400",
    },
  ];

  return (
    <Layout>
      <div className="container py-12">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Sparkles className="h-4 w-4" />
            Powered by SVD Analytics
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
            What do you want to analyze?
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Choose an analysis type to uncover powerful insights about your restaurant's performance
          </p>
        </div>

        {/* Basic Section */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Basic Analysis</h2>
              <p className="text-sm text-muted-foreground">Core SVD-powered insights for your restaurant</p>
            </div>
          </div>

          {/* Basic Cards Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {basicAnalyses.map((analysis, idx) => (
              <AnalysisCard
                key={idx}
                icon={analysis.icon}
                title={analysis.title}
                subtitle={analysis.subtitle}
                description={analysis.description}
                features={analysis.features}
                ctaText={analysis.ctaText}
                onClick={() => navigate(analysis.path)}
                gradient={analysis.gradient}
                iconBg={analysis.iconBg}
                delay={analysis.delay}
              />
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="relative my-12">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border/50" />
          </div>
          <div className="relative flex justify-center">
            <div className="bg-background px-6 py-2 rounded-full border border-border/50 flex items-center gap-2">
              <Zap className="h-4 w-4 text-purple-500" />
              <span className="text-sm font-medium text-muted-foreground">Advanced Capabilities</span>
            </div>
          </div>
        </div>

        {/* Advanced Section */}
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
              <Brain className="h-5 w-5 text-purple-500" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Advanced Analysis</h2>
              <p className="text-sm text-muted-foreground">AI-powered predictions using deep learning</p>
            </div>
          </div>

          {/* Advanced Cards Grid */}
          <div className="w-full grid grid-cols-1 gap-6">
            {advancedAnalyses.map((analysis, idx) => (
              <AnalysisCard
                key={idx}
                icon={analysis.icon}
                title={analysis.title}
                subtitle={analysis.subtitle}
                description={analysis.description}
                features={analysis.features}
                ctaText={analysis.ctaText}
                onClick={() => navigate(analysis.path)}
                gradient={analysis.gradient}
                iconBg={analysis.iconBg}
                delay={analysis.delay}
                badge={analysis.badge}
                badgeColor={analysis.badgeColor}
              />
            ))}
          </div>
        </div>

        {/* Bottom hint */}
        <div className="text-center mt-16 animate-fade-up" style={{ animationDelay: "400ms" }}>
          <p className="text-sm text-muted-foreground">
            💡 All analyses use real <span className="font-semibold text-primary">Singular Value Decomposition (SVD)</span> for accurate insights
          </p>
        </div>
      </div>
    </Layout>
  );
}
