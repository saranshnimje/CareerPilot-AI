import { cookies } from "next/headers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const API = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default async function DashboardPage() {
  const cookieStore = cookies();
  const cookieHeader = cookieStore.toString();
  const res = await fetch(`${API}/api/profile`, { headers: { Cookie: cookieHeader }, cache: "no-store" });
  const { profile: user } = await res.json();
  const p = user.profile;
  const skills = user.skills ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user.name ?? "Student"}</h1>
        <p className="text-muted-foreground">Here is your career development overview.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-base">Profile completion</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold">{p?.profileCompletion ?? 0}%</div></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Education</CardTitle><CardDescription>{p?.educationLevel ?? "Not specified"}</CardDescription></CardHeader>
          <CardContent className="text-sm text-muted-foreground">{p?.degree ?? "—"} {p?.institution ? `at ${p.institution}` : ""}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Career goal</CardTitle><CardDescription>{p?.preferredCareer ?? "Still exploring"}</CardDescription></CardHeader>
          <CardContent className="text-sm text-muted-foreground">{p?.careerGoalText ?? "No career goal set yet."}</CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Your skills</CardTitle></CardHeader>
        <CardContent>
          {skills.length === 0 ? <p className="text-sm text-muted-foreground">No skills added yet.</p> : (
            <div className="flex flex-wrap gap-2">{skills.map((s: { id: string; skill: { name: string }; proficiency: string }) => <Badge key={s.id} variant="secondary">{s.skill.name} — {s.proficiency.toLowerCase()}</Badge>)}</div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Interests</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {(p?.interests ?? []).map((i: string) => <Badge key={i} variant="outline">{i}</Badge>)}
            {(p?.customInterests ?? []).map((i: string) => <Badge key={i} variant="outline">{i}</Badge>)}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}