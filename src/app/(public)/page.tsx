import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Compass,
  ClipboardCheck,
  GitBranch,
  FolderKanban,
  BarChart3,
  MessageCircle,
  Sparkles,
  Target,
} from "lucide-react";

const features = [
  { icon: Compass, title: "Career Discovery", desc: "Explore 14+ tech careers with clear requirements and AI-powered personalized recommendations." },
  { icon: ClipboardCheck, title: "Skill Assessment", desc: "Verify your skills with real assessments and track your true level, not just self-reports." },
  { icon: Target, title: "Skill Gap Analysis", desc: "See exactly what you're missing for your target career and why each skill matters." },
  { icon: GitBranch, title: "Personalized Roadmap", desc: "Get a week-by-week learning plan adapted to your time, level, and goals." },
  { icon: FolderKanban, title: "Project Recommendations", desc: "Build portfolio-ready projects matched to your skills and career path." },
  { icon: BarChart3, title: "Progress Tracking", desc: "Visualize your growth with real data-driven analytics and readiness indicators." },
  { icon: MessageCircle, title: "AI Career Companion", desc: "Ask anything about your journey and get personalized, context-aware guidance." },
  { icon: Sparkles, title: "Adaptive Learning", desc: "The platform adjusts your plan as you learn, complete tasks, and improve." },
];

const steps = [
  { n: "01", title: "Create your profile", desc: "Share your education, skills, interests, and goals in a guided onboarding flow." },
  { n: "02", title: "Discover your career", desc: "Get explainable career recommendations and pick a target path." },
  { n: "03", title: "Assess & analyze gaps", desc: "Take skill assessments and see your gaps against career requirements." },
  { n: "04", title: "Follow your roadmap", desc: "Execute a personalized plan, build projects, and track real progress." },
];

export default function HomePage() {
  return (
    <div>
      <section className="container px-4 py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="secondary" className="mb-4">
            Your Personalized Career Development Companion
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
            Your Skills. Your Career. Your Roadmap.
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            CareerPilot AI turns your profile into a structured, adaptive career journey — from discovering the right
            path to landing your first internship.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg">
              <Link href="/register">Get started free</Link>
            </Button>
            <Button variant="outline" size="lg">
              <Link href="/#features">Explore features</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Phase 2 foundation — full features arrive in upcoming phases.
          </p>
        </div>
      </section>

      <section id="features" className="border-t bg-muted/30 py-20">
        <div className="container px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Everything you need to grow</h2>
            <p className="mt-3 text-muted-foreground">
              A complete, connected platform — not a collection of unrelated tools.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title}>
                  <CardHeader>
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-lg">{f.title}</CardTitle>
                    <CardDescription>{f.desc}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20">
        <div className="container px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
            <p className="mt-3 text-muted-foreground">Four steps from profile to career readiness.</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {steps.map((s) => (
              <Card key={s.n}>
                <CardHeader>
                  <div className="text-3xl font-bold text-primary/30">{s.n}</div>
                  <CardTitle className="text-lg">{s.title}</CardTitle>
                  <CardDescription>{s.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t bg-muted/30 py-20">
        <div className="container px-4">
          <Card className="mx-auto max-w-3xl text-center">
            <CardHeader>
              <CardTitle className="text-2xl">Start your career journey today</CardTitle>
              <CardDescription>
                Create a free account and build your personalized roadmap in minutes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button size="lg">
                <Link href="/register">Create account</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}