import { Layout } from "@/components/layout/Layout";
import { Link } from "react-router-dom";
import {
  HelpCircle, ChevronDown, BookOpen, MessageCircle,
  Zap, Database, Brain, BarChart3, Shield, Clock,
  Mail, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const faqItems: FAQItem[] = [
  {
    category: "General",
    question: "What is SVD Restaurant Analytics?",
    answer: "SVD Restaurant Analytics is a powerful platform that uses Singular Value Decomposition (SVD) and machine learning to analyze restaurant data. It helps you understand customer patterns, optimize staffing, and make data-driven decisions for your restaurant business."
  },
  {
    category: "General",
    question: "Do I need technical knowledge to use this platform?",
    answer: "No! The platform is designed to be user-friendly. You simply upload your data (or use demo data), and the system handles all the complex mathematics behind the scenes. Results are presented in intuitive visualizations and actionable recommendations."
  },
  {
    category: "Data",
    question: "What data format do I need?",
    answer: "You can upload data in CSV format. The platform supports various matrix configurations: Customers × Days, Days × Hours, and Dishes × Customers. Each analysis page provides demo data and templates to help you get started."
  },
  {
    category: "Data",
    question: "Is my data secure?",
    answer: "Yes, your data is processed locally on the server and is not shared with third parties. We recommend not including personally identifiable information (PII) in your uploads. All analysis is performed in real-time and data is not permanently stored unless you explicitly enable storage features."
  },
  {
    category: "Analysis",
    question: "What is SVD and why is it useful?",
    answer: "Singular Value Decomposition (SVD) is a mathematical technique that breaks down complex data into simpler patterns. For restaurants, it reveals hidden behavioral patterns like 'weekday regulars' vs 'weekend visitors', or 'lunch crowd' vs 'dinner crowd'. This helps you make targeted business decisions."
  },
  {
    category: "Analysis",
    question: "What do the 'patterns' represent?",
    answer: "Patterns are automatically detected behavioral groups in your data. For example, in customer analysis, Pattern 1 might represent 'weekday business clients' while Pattern 2 represents 'weekend family diners'. The singular values show how important each pattern is to your overall business."
  },
  {
    category: "Analysis",
    question: "What is the 'k' parameter?",
    answer: "The 'k' parameter controls how many patterns (dimensions) to keep in the analysis. A higher k captures more detail but may include noise. A lower k focuses on the most important patterns. We recommend starting with k=3 and adjusting based on variance explained (aim for 80-90%)."
  },
  {
    category: "Predictions",
    question: "How does the AI prediction work?",
    answer: "The prediction feature combines SVD dimensionality reduction with LSTM (Long Short-Term Memory) neural networks. SVD extracts key patterns from your historical data, and LSTM learns temporal dependencies to forecast next week's attendance patterns."
  },
  {
    category: "Predictions",
    question: "How much historical data do I need for predictions?",
    answer: "For best results, we recommend at least 7-12 weeks of historical data. The minimum is 7 weeks to enable the LSTM training. More data generally leads to better predictions, especially if it captures seasonal patterns."
  },
  {
    category: "Technical",
    question: "What technology stack is used?",
    answer: "The frontend is built with React, TypeScript, and Tailwind CSS. The backend uses Python with FastAPI, NumPy for SVD calculations, and TensorFlow/Keras for LSTM predictions. Optional PostgreSQL database for data persistence."
  },
  {
    category: "Technical",
    question: "Can I integrate this with my POS system?",
    answer: "Currently, the platform works with CSV file uploads. We're working on API integrations for popular POS systems. In the meantime, you can export your POS data to CSV and analyze it here."
  },
  {
    category: "Pricing",
    question: "Is SVD Restaurant Analytics free?",
    answer: "The current version is completely free and open-source. We believe in making powerful analytics accessible to all restaurant owners, from small cafés to large chains."
  },
];

const categories = ["All", "General", "Data", "Analysis", "Predictions", "Technical", "Pricing"];

export default function FAQ() {
  const [openItem, setOpenItem] = useState<number | null>(0);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredItems = selectedCategory === "All"
    ? faqItems
    : faqItems.filter(item => item.category === selectedCategory);

  return (
    <Layout>
      <div className="container py-12 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <HelpCircle className="h-4 w-4" />
            Frequently Asked Questions
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Got <span className="gradient-text">Questions?</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Find answers to common questions about SVD Restaurant Analytics
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium transition-all",
                selectedCategory === category
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted hover:bg-muted/80 text-muted-foreground"
              )}
            >
              {category}
            </button>
          ))}
        </div>

        {/* FAQ List */}
        <div className="space-y-4 mb-12">
          {filteredItems.map((item, index) => (
            <div
              key={index}
              className={cn(
                "glass-card rounded-xl border overflow-hidden transition-all",
                openItem === index ? "border-primary/50" : "border-border/50"
              )}
            >
              <button
                onClick={() => setOpenItem(openItem === index ? null : index)}
                className="w-full p-6 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-4">
                  <span className={cn(
                    "px-2 py-1 rounded text-xs font-medium",
                    item.category === "General" && "bg-blue-500/20 text-blue-500",
                    item.category === "Data" && "bg-green-500/20 text-green-500",
                    item.category === "Analysis" && "bg-purple-500/20 text-purple-500",
                    item.category === "Predictions" && "bg-orange-500/20 text-orange-500",
                    item.category === "Technical" && "bg-pink-500/20 text-pink-500",
                    item.category === "Pricing" && "bg-yellow-500/20 text-yellow-600",
                  )}>
                    {item.category}
                  </span>
                  <h3 className="font-semibold">{item.question}</h3>
                </div>
                <ChevronDown className={cn(
                  "h-5 w-5 text-muted-foreground transition-transform",
                  openItem === index && "rotate-180"
                )} />
              </button>
              {openItem === index && (
                <div className="px-6 pb-6 pt-0 text-muted-foreground animate-fade-in">
                  <p>{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Contact Section */}
        <div className="glass-card p-8 rounded-2xl border text-center">
          <MessageCircle className="h-12 w-12 text-primary mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-2">Still have questions?</h3>
          <p className="text-muted-foreground mb-6">
            Can't find what you're looking for? We're here to help!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild size="lg">
              <a href="mailto:support@svdanalytics.com">
                <Mail className="h-4 w-4 mr-2" />
                Contact Support
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/docs">
                <BookOpen className="h-4 w-4 mr-2" />
                Read Documentation
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
