import { Layout } from "@/components/layout/Layout";
import { Link } from "react-router-dom";
import {
  Users, Heart, Target, Lightbulb, Code, GraduationCap,
  ChartColumn, Github, Linkedin, Mail, ArrowRight, Sparkles,
  Award, Globe, Rocket, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const teamMembers = [
  {
    name: "Mohamed",
    role: "Full Stack Developer & ML Engineer",
    bio: "Passionate about combining web technologies with machine learning to create impactful solutions.",
    avatar: "M",
    color: "from-blue-500 to-cyan-500",
  },
  {
    name: "Ahmed",
    role: "Data Scientist",
    bio: "Expert in statistical analysis and SVD algorithms with a focus on restaurant industry applications.",
    avatar: "A",
    color: "from-purple-500 to-pink-500",
  },
  {
    name: "Sara",
    role: "UX/UI Designer",
    bio: "Creating intuitive and beautiful interfaces that make complex data accessible to everyone.",
    avatar: "S",
    color: "from-orange-500 to-red-500",
  },
];

const values = [
  {
    icon: Target,
    title: "Data-Driven Decisions",
    description: "We believe every restaurant owner deserves access to powerful analytics to make informed business decisions.",
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    description: "Combining cutting-edge mathematics (SVD) with modern AI (LSTM) to deliver unique insights.",
  },
  {
    icon: Heart,
    title: "Accessibility",
    description: "Making complex algorithms accessible through intuitive interfaces that anyone can use.",
  },
  {
    icon: Code,
    title: "Open Source",
    description: "Committed to transparency and community-driven development for continuous improvement.",
  },
];

const stats = [
  { value: "3", label: "Analysis Types" },
  { value: "SVD", label: "Core Algorithm" },
  { value: "LSTM", label: "AI Predictions" },
  { value: "100%", label: "Free to Use" },
];

export default function About() {
  return (
    <Layout>
      <div className="container py-12">
        {/* Hero Section */}
        <div className="text-center mb-20 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Users className="h-4 w-4" />
            About Us
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Empowering Restaurants with{" "}
            <span className="gradient-text">Smart Analytics</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            We're on a mission to democratize data analytics for the restaurant industry.
            Using advanced mathematics and AI, we help restaurant owners uncover hidden patterns
            and make smarter business decisions.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={cn(
                "glass-card p-6 rounded-2xl border text-center animate-fade-up",
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <p className="text-4xl font-bold gradient-text mb-2">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Mission Section */}
        <div className="glass-card p-12 rounded-3xl border mb-20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl" />

          <div className="relative grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
                <Rocket className="h-4 w-4" />
                Our Mission
              </div>
              <h2 className="text-3xl font-bold mb-4">
                Transform Restaurant Data into Actionable Insights
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                We believe that every restaurant, regardless of size, should have access to
                sophisticated analytics. Our platform combines the mathematical elegance of
                Singular Value Decomposition with the predictive power of LSTM neural networks
                to deliver insights that were previously only available to large corporations.
              </p>
              <Button asChild>
                <Link to="/analyze">
                  Try It Now <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-3xl bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 flex items-center justify-center">
                <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-2xl shadow-primary/25">
                  <ChartColumn className="h-16 w-16 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Values */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
              <Star className="h-4 w-4" />
              Our Values
            </div>
            <h2 className="text-3xl font-bold">What Drives Us</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <div
                key={value.title}
                className="glass-card p-6 rounded-2xl border animate-fade-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <value.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{value.title}</h3>
                <p className="text-sm text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              <Users className="h-4 w-4" />
              The Team
            </div>
            <h2 className="text-3xl font-bold">Meet Our Creators</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {teamMembers.map((member, index) => (
              <div
                key={member.name}
                className="glass-card p-8 rounded-2xl border text-center animate-fade-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={cn(
                  "w-24 h-24 rounded-2xl mx-auto mb-6 flex items-center justify-center",
                  "bg-gradient-to-br text-white text-3xl font-bold shadow-lg",
                  member.color
                )}>
                  {member.avatar}
                </div>
                <h3 className="text-xl font-bold mb-1">{member.name}</h3>
                <p className="text-sm text-primary font-medium mb-3">{member.role}</p>
                <p className="text-muted-foreground text-sm">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Technology Stack */}
        <div className="glass-card p-12 rounded-3xl border mb-20">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
              <Code className="h-4 w-4" />
              Technology
            </div>
            <h2 className="text-3xl font-bold">Built with Modern Tech</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "React", desc: "Frontend Framework" },
              { name: "TypeScript", desc: "Type Safety" },
              { name: "FastAPI", desc: "Backend API" },
              { name: "NumPy", desc: "SVD Calculations" },
              { name: "TensorFlow", desc: "LSTM Models" },
              { name: "Tailwind", desc: "Styling" },
              { name: "Recharts", desc: "Visualizations" },
              { name: "PostgreSQL", desc: "Data Storage" },
            ].map((tech) => (
              <div key={tech.name} className="p-4 rounded-xl bg-muted/50 text-center">
                <p className="font-semibold">{tech.name}</p>
                <p className="text-xs text-muted-foreground">{tech.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center glass-card p-12 rounded-3xl border bg-gradient-to-br from-primary/5 via-transparent to-secondary/5">
          <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Restaurant?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
            Join hundreds of restaurant owners who are already using SVD Analytics
            to make smarter decisions and grow their business.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild size="lg" className="bg-gradient-to-r from-primary to-primary/80">
              <Link to="/analyze">
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/docs">
                Read Documentation
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
