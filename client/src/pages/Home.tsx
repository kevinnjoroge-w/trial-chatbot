import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import {
  BookOpen,
  Zap,
  Lock,
  BarChart3,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();

  // Redirect to chat if already logged in
  if (!loading && user) {
    navigate("/chat");
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-sidebar/10">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/manus-storage/jossie_logo_46c22d68.webp"
              alt="Jossie"
              className="h-8"
            />
            <span className="font-semibold text-lg">Virtual Employee</span>
          </div>
          <a
            href={getLoginUrl()}
            className="text-primary hover:underline text-sm font-medium"
          >
            Sign in
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Your Company Knowledge,
              <span className="text-primary"> Instantly Available</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Ask questions about company policies, financial reports, and
              documents. Get instant, source-cited answers powered by AI and
              your company's knowledge base.
            </p>
            <div className="flex gap-4">
              <Button
                asChild
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <a href={getLoginUrl()}>
                  Sign in with your company account
                  <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
              <Button variant="outline" size="lg">
                Learn More
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl blur-3xl"></div>
            <Card className="relative p-8 bg-card border-2 border-primary/20">
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">
                      What is our leave policy?
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Employees are entitled to 21 working days per year...
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="w-4 h-4 text-secondary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">
                      Q3 Financial Summary
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Revenue: KES 24.7M, Growth: 12.3% YoY...
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                    <Lock className="w-4 h-4 text-accent" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">
                      Data Protection Policy
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      All data is encrypted and stored securely...
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Features Section */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold mb-12 text-center">
            Powerful Features
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-8 border-border hover:border-primary/50 transition-colors">
              <Zap className="w-12 h-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Instant Answers</h3>
              <p className="text-muted-foreground">
                Get answers to your questions in seconds, with sources cited
                from your company documents.
              </p>
            </Card>

            <Card className="p-8 border-border hover:border-primary/50 transition-colors">
              <Lock className="w-12 h-12 text-secondary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Secure & Private</h3>
              <p className="text-muted-foreground">
                Your company data stays private. Only employees with proper
                access can view results.
              </p>
            </Card>

            <Card className="p-8 border-border hover:border-primary/50 transition-colors">
              <BarChart3 className="w-12 h-12 text-accent mb-4" />
              <h3 className="text-xl font-semibold mb-3">Admin Control</h3>
              <p className="text-muted-foreground">
                Admins can manage documents, monitor sync status, and track
                usage analytics.
              </p>
            </Card>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="bg-card border border-border rounded-2xl p-12 mb-20">
          <h2 className="text-3xl font-bold mb-8">Why Use Jossie Virtual Employee?</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {[
              "Reduce time spent searching for information",
              "Ensure consistent access to company policies",
              "Improve employee onboarding and training",
              "Centralize knowledge management",
              "Track frequently asked questions",
              "Maintain document version control",
            ].map((benefit, i) => (
              <div key={i} className="flex gap-3">
                <CheckCircle className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                <p className="text-foreground">{benefit}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Sign in with your company account to access your knowledge base
          </p>
          <Button
            asChild
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <a href={getLoginUrl()}>
              Sign in with your company account
              <ArrowRight className="w-4 h-4 ml-2" />
            </a>
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 mt-20 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>
            Jossie Virtual Employee © 2024. Powered by advanced AI and your
            company's knowledge base.
          </p>
        </div>
      </footer>
    </div>
  );
}
