import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import {
  MessageSquare,
  Zap,
  Lock,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Shield,
  Clock,
} from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();

  if (!loading && user) {
    navigate("/chat");
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white border-b border-gray-100 z-50 backdrop-blur-sm bg-white/80">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/manus-storage/jossie_logo_46c22d68.webp"
              alt="Jossie"
              className="h-8"
            />
            <div>
              <p className="font-bold text-lg text-gray-900">Jossie</p>
              <p className="text-xs text-gray-500">Virtual Employee</p>
            </div>
          </div>
          <a
            href={getLoginUrl()}
            className="px-6 py-2 text-blue-600 font-semibold hover:text-blue-700 transition-colors"
          >
            Sign In
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full mb-6 border border-blue-100">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-semibold text-blue-600">
                Powered by AI
              </span>
            </div>

            <h1 className="text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Your Company Knowledge,
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-600">
                Instantly Available
              </span>
            </h1>

            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Ask questions about company policies, financial reports, and
              documents. Get instant, source-cited answers powered by AI and
              your company's knowledge base.
            </p>

            <div className="flex gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-blue-600 text-white hover:bg-blue-700 px-8 py-6 text-lg rounded-lg font-semibold"
              >
                <a href={getLoginUrl()}>
                  Sign in with your company account
                  <ArrowRight className="w-5 h-5 ml-2" />
                </a>
              </Button>
            </div>
          </div>

          {/* Preview Card */}
          <div className="relative mt-20">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-green-600/10 rounded-2xl blur-3xl"></div>
            <div className="relative bg-white border border-gray-200 rounded-2xl p-8 shadow-lg">
              <div className="grid grid-cols-3 gap-6">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                      <MessageSquare className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-900 text-sm">
                        What is our leave policy?
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Employees are entitled to 21 working days per year...
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0 mt-1">
                      <BarChart3 className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-900 text-sm">
                        Q3 Financial Summary
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Revenue: KES 24.7M, Growth: 12.3% YoY...
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                      <Shield className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-900 text-sm">
                        Data Protection Policy
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        All data is encrypted and stored securely...
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose Jossie Virtual Employee?
            </h2>
            <p className="text-lg text-gray-600">
              Enterprise-grade knowledge management built for modern teams
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Instant Answers",
                description:
                  "Get answers to your questions in seconds, with sources cited from your company documents.",
                color: "blue",
              },
              {
                icon: Lock,
                title: "Secure & Private",
                description:
                  "Your company data stays private. Only employees with proper access can view results.",
                color: "green",
              },
              {
                icon: BarChart3,
                title: "Admin Control",
                description:
                  "Admins can manage documents, monitor sync status, and track usage analytics.",
                color: "blue",
              },
            ].map((feature, i) => {
              const Icon = feature.icon;
              const bgColor =
                feature.color === "blue" ? "bg-blue-50" : "bg-green-50";
              const iconColor =
                feature.color === "blue" ? "text-blue-600" : "text-green-600";

              return (
                <div
                  key={i}
                  className="bg-white rounded-xl p-8 border border-gray-200 hover:border-gray-300 transition-all hover:shadow-lg"
                >
                  <div className={`w-12 h-12 rounded-lg ${bgColor} flex items-center justify-center mb-6`}>
                    <Icon className={`w-6 h-6 ${iconColor}`} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center">
            Built for Enterprise Teams
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              "Reduce time spent searching for information",
              "Ensure consistent access to company policies",
              "Improve employee onboarding and training",
              "Centralize knowledge management",
              "Track frequently asked questions",
              "Maintain document version control",
            ].map((benefit, i) => (
              <div key={i} className="flex gap-4">
                <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                <p className="text-gray-700 text-lg">{benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-16 px-6 bg-gradient-to-r from-blue-600 to-green-600">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 text-white">
            {[
              { label: "Instant Answers", value: "<2s" },
              { label: "Document Formats", value: "6+" },
              { label: "Security Level", value: "Enterprise" },
              { label: "Uptime", value: "99.9%" },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <p className="text-4xl font-bold mb-2">{stat.value}</p>
                <p className="text-blue-100">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Ready to Transform Your Knowledge Management?
          </h2>
          <p className="text-xl text-gray-600 mb-10">
            Sign in with your company account to start asking questions and get
            instant answers powered by AI.
          </p>
          <Button
            asChild
            size="lg"
            className="bg-blue-600 text-white hover:bg-blue-700 px-8 py-6 text-lg rounded-lg font-semibold"
          >
            <a href={getLoginUrl()}>
              Get Started Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </a>
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-gray-50 py-12 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-600">
            Jossie Virtual Employee © 2024. Powered by advanced AI and your
            company's knowledge base.
          </p>
          <p className="text-gray-500 text-sm mt-4">
            Enterprise-grade knowledge management for modern teams
          </p>
        </div>
      </footer>
    </div>
  );
}
