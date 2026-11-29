"use client";

import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileUpdateSchema } from "@/lib/validations/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSession } from "next-auth/react";

type FormValues = {
  name?: string;
  location?: string | null;
  intro?: string | null;
  profileImageUrl?: string | null;
  educationLevel?: string | null;
  institution?: string | null;
  degree?: string | null;
  branch?: string | null;
  academicYear?: number | null;
  graduationYear?: number | null;
  interests?: string[];
  customInterests?: string[];
  preferredCareer?: string | null;
  careerGoalText?: string | null;
  experienceLevel?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  learningHoursPerWeek?: number | null;
  learningStyle?: string | null;
  targetTimelineWeeks?: number | null;
  skills?: { name: string; proficiency: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT"; yearsExperience?: number }[];
  onboardingStep?: number;
  onboardingCompleted?: boolean;
};

const STEPS = [
  "Basic info",
  "Education",
  "Skills",
  "Interests",
  "Career goals",
  "Learning prefs",
  "Review",
];

const INTEREST_OPTIONS = [
  "Artificial Intelligence",
  "Machine Learning",
  "Data Science",
  "Web Development",
  "Mobile Development",
  "Cybersecurity",
  "Cloud Computing",
  "DevOps",
  "Internet of Things",
  "Embedded Systems",
];

export function OnboardingForm() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customInterest, setCustomInterest] = useState("");
  const { update: updateSession } = useSession();

  const form = useForm<FormValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      name: "",
      location: "",
      intro: "",
      profileImageUrl: "",
      educationLevel: "",
      institution: "",
      degree: "",
      branch: "",
      academicYear: null,
      graduationYear: null,
      interests: [],
      customInterests: [],
      preferredCareer: "",
      careerGoalText: "",
      experienceLevel: "BEGINNER",
      learningHoursPerWeek: 10,
      learningStyle: "",
      targetTimelineWeeks: 12,
      skills: [],
      onboardingStep: 0,
      onboardingCompleted: false,
    },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "skills" });

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/profile");
        if (res.ok) {
          const { profile } = await res.json();
          const u = profile;
          const p = u.profile;
          const skills = (u.skills ?? []).map((s: { skill: { name: string }; proficiency: string; yearsExperience: number | null }) => ({
            name: s.skill.name,
            proficiency: s.proficiency,
            yearsExperience: s.yearsExperience ?? undefined,
          }));
          form.reset({
            name: u.name ?? "",
            location: p?.location ?? "",
            intro: p?.intro ?? "",
            profileImageUrl: p?.profileImageUrl ?? u.image ?? "",
            educationLevel: p?.educationLevel ?? "",
            institution: p?.institution ?? "",
            degree: p?.degree ?? "",
            branch: p?.branch ?? "",
            academicYear: p?.academicYear ?? null,
            graduationYear: p?.graduationYear ?? null,
            interests: p?.interests ?? [],
            customInterests: p?.customInterests ?? [],
            preferredCareer: p?.preferredCareer ?? "",
            careerGoalText: p?.careerGoalText ?? "",
            experienceLevel: p?.experienceLevel ?? "BEGINNER",
            learningHoursPerWeek: p?.learningHoursPerWeek ?? 10,
            learningStyle: p?.learningStyle ?? "",
            targetTimelineWeeks: p?.targetTimelineWeeks ?? 12,
            skills,
            onboardingStep: p?.onboardingStep ?? 0,
            onboardingCompleted: p?.onboardingCompleted ?? false,
          });
          if (p?.onboardingStep) setStep(Math.min(p.onboardingStep, STEPS.length - 1));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [form]);

  const savePartial = async (completed: boolean) => {
    const values = form.getValues();
    const payload = { ...values, onboardingStep: step + (completed ? 0 : 1), onboardingCompleted: completed };
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.error?.message ?? "Failed to save profile.");
    }
  };

  const handleNext = async () => {
    setError(null);
    // basic field validation per step
    const stepFields: (keyof FormValues)[][] = [
      ["name"],
      ["educationLevel", "institution", "degree"],
      ["skills"],
      ["interests"],
      ["preferredCareer"],
      ["learningHoursPerWeek"],
      [],
    ];
    const fieldsToValidate = stepFields[step] ?? [];
    const ok = await form.trigger(fieldsToValidate as (keyof FormValues)[]);
    if (!ok) return;
    try {
      setSaving(true);
      await savePartial(false);
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => setStep((s) => Math.max(s - 1, 0));

  const handleFinish = async () => {
    console.log("handleFinish called");
    setError(null);
    try {
      setSaving(true);
      await savePartial(true);
      console.log("savePartial done, refreshing session");
      // Refresh the session to get updated onboardingCompleted status
      await updateSession({ onboardingCompleted: true });
      console.log("session updated, redirecting");
      window.location.href = "/dashboard";
    } catch (e) {
      console.log("savePartial error", e);
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const toggleInterest = (interest: string) => {
    const current = form.getValues("interests") ?? [];
    if (current.includes(interest)) {
      form.setValue("interests", current.filter((i) => i !== interest));
    } else {
      form.setValue("interests", [...current, interest]);
    }
  };

  const addCustomInterest = () => {
    const v = customInterest.trim();
    if (!v) return;
    const current = form.getValues("customInterests") ?? [];
    if (!current.includes(v)) form.setValue("customInterests", [...current, v]);
    setCustomInterest("");
  };

  if (loading) {
    return <div className="container py-10 text-muted-foreground">Loading your profile…</div>;
  }

  return (
    <div className="container max-w-2xl py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Onboarding</h1>
        <p className="text-muted-foreground">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
        <div className="mt-3 h-2 w-full rounded-full bg-muted">
          <div
            className="h-2 rounded-full bg-primary transition-all"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{STEPS[step]}</CardTitle>
          <CardDescription>Complete your profile to personalize CareerPilot AI.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === 0 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" {...form.register("name")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location (optional)</Label>
                <Input id="location" {...form.register("location")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="intro">Short introduction (optional)</Label>
                <Input id="intro" {...form.register("intro")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profileImageUrl">Profile image URL (optional)</Label>
                <Input id="profileImageUrl" {...form.register("profileImageUrl")} />
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="educationLevel">Education level</Label>
                <Input id="educationLevel" placeholder="e.g. Undergraduate" {...form.register("educationLevel")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="institution">Institution</Label>
                <Input id="institution" {...form.register("institution")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="degree">Degree / Course</Label>
                <Input id="degree" {...form.register("degree")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch">Specialization / Branch</Label>
                <Input id="branch" {...form.register("branch")} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="academicYear">Current academic year</Label>
                  <Input id="academicYear" type="number" {...form.register("academicYear")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="graduationYear">Graduation year</Label>
                  <Input id="graduationYear" type="number" {...form.register("graduationYear")} />
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-sm text-muted-foreground">
                Add your existing technical skills and self-reported proficiency. These are self-reported, not verified.
              </p>
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-12 gap-2">
                  <div className="col-span-5">
                    <Input placeholder="Skill name" {...form.register(`skills.${index}.name`)} />
                  </div>
                  <div className="col-span-3">
                    <select
                      className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm"
                      {...form.register(`skills.${index}.proficiency`)}
                    >
                      <option value="BEGINNER">Beginner</option>
                      <option value="INTERMEDIATE">Intermediate</option>
                      <option value="ADVANCED">Advanced</option>
                      <option value="EXPERT">Expert</option>
                    </select>
                  </div>
                  <div className="col-span-3">
                    <Input type="number" placeholder="Years" {...form.register(`skills.${index}.yearsExperience`)} />
                  </div>
                  <div className="col-span-1 flex items-center">
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>×</Button>
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => append({ name: "", proficiency: "BEGINNER", yearsExperience: undefined })}>
                Add skill
              </Button>
            </>
          )}

          {step === 3 && (
            <>
              <p className="text-sm text-muted-foreground">Select your technology interests.</p>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((opt) => {
                  const selected = (form.watch("interests") ?? []).includes(opt);
                  return (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => toggleInterest(opt)}
                      className={`rounded-full border px-3 py-1 text-sm transition-colors ${selected ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent"}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2">
                <Label htmlFor="customInterest">Custom interest</Label>
                <div className="flex gap-2">
                  <Input id="customInterest" value={customInterest} onChange={(e) => setCustomInterest(e.target.value)} />
                  <Button type="button" variant="outline" onClick={addCustomInterest}>Add</Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(form.watch("customInterests") ?? []).map((c) => (
                    <Badge key={c} variant="secondary">{c}</Badge>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="preferredCareer">Target career role (optional)</Label>
                <Input id="preferredCareer" placeholder="e.g. AI/ML Engineer" {...form.register("preferredCareer")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="careerGoalText">Career goals (optional)</Label>
                <Input id="careerGoalText" {...form.register("careerGoalText")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="experienceLevel">Experience level</Label>
                <select id="experienceLevel" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" {...form.register("experienceLevel")}>
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="learningHoursPerWeek">Weekly learning hours</Label>
                <Input id="learningHoursPerWeek" type="number" {...form.register("learningHoursPerWeek")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="learningStyle">Preferred learning style (optional)</Label>
                <Input id="learningStyle" placeholder="e.g. video, reading, hands-on" {...form.register("learningStyle")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="targetTimelineWeeks">Target timeline (weeks)</Label>
                <Input id="targetTimelineWeeks" type="number" {...form.register("targetTimelineWeeks")} />
              </div>
            </>
          )}

          {step === 6 && (
            <div className="space-y-3 text-sm">
              <p className="text-muted-foreground">Review your information before completing onboarding.</p>
              <div><strong>Name:</strong> {form.watch("name")}</div>
              <div><strong>Education:</strong> {form.watch("educationLevel")} — {form.watch("degree")} at {form.watch("institution")}</div>
              <div><strong>Skills:</strong> {(form.watch("skills") ?? []).map((s) => s.name).join(", ") || "None"}</div>
              <div><strong>Interests:</strong> {[...(form.watch("interests") ?? []), ...(form.watch("customInterests") ?? [])].join(", ") || "None"}</div>
              <div><strong>Career goal:</strong> {form.watch("preferredCareer") || "Still exploring"}</div>
              <div><strong>Learning:</strong> {form.watch("learningHoursPerWeek")} h/week for {form.watch("targetTimelineWeeks")} weeks</div>
            </div>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex justify-between pt-4">
            <Button type="button" variant="outline" onClick={handleBack} disabled={step === 0 || saving}>
              Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button type="button" onClick={handleNext} disabled={saving}>
                {saving ? "Saving…" : "Next"}
              </Button>
            ) : (
            <Button type="button" onClick={handleFinish} disabled={saving}>
                {saving ? "Completing…" : "Complete onboarding"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}