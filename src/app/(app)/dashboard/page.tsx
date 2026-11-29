import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true, skills: { include: { skill: true } } },
  });
  if (!user) redirect("/login");

  if (!user.profile?.onboardingCompleted) {
    redirect("/onboarding");
  }

  const profile = user.profile;
  const skills = user.skills;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user.name ?? "Student"}</h1>
        <p className="text-muted-foreground">Here is your career development overview.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Profile completion</CardTitle>
            <CardDescription>Your profile progress</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{profile?.profileCompletion ?? 0}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Education</CardTitle>
            <CardDescription>{profile?.educationLevel ?? "Not specified"}</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {profile?.degree ?? "—"} {profile?.institution ? `at ${profile.institution}` : ""}
            {profile?.graduationYear ? ` (grad ${profile.graduationYear})` : ""}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Career goal</CardTitle>
            <CardDescription>{profile?.preferredCareer ?? "Still exploring"}</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {profile?.careerGoalText ?? "No career goal set yet."}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your skills</CardTitle>
          <CardDescription>Self-reported proficiency</CardDescription>
        </CardHeader>
        <CardContent>
          {skills.length === 0 ? (
            <p className="text-sm text-muted-foreground">No skills added yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <Badge key={s.id} variant="secondary">
                  {s.skill.name} — {s.proficiency.toLowerCase()}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Interests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {(profile?.interests ?? []).map((i) => (
              <Badge key={i} variant="outline">{i}</Badge>
            ))}
            {(profile?.customInterests ?? []).map((i) => (
              <Badge key={i} variant="outline">{i}</Badge>
            ))}
            {(profile?.interests?.length ?? 0) === 0 && (profile?.customInterests?.length ?? 0) === 0 && (
              <p className="text-sm text-muted-foreground">No interests selected yet.</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Learning preferences</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {profile?.learningHoursPerWeek ?? "—"} hours/week · {profile?.learningStyle ?? "any style"} · target {profile?.targetTimelineWeeks ?? "—"} weeks
        </CardContent>
      </Card>
    </div>
  );
}