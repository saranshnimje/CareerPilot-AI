import { z } from "zod";

export const proficiencyEnum = z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]);

export const skillEntrySchema = z.object({
  name: z.string().trim().min(1).max(60),
  proficiency: proficiencyEnum.default("BEGINNER"),
  yearsExperience: z.coerce.number().int().min(0).max(50).optional(),
});

export const profileUpdateSchema = z.object({
  // personal
  name: z.string().trim().min(1).max(80).optional(),
  location: z.string().trim().max(120).optional().nullable(),
  intro: z.string().trim().max(500).optional().nullable(),
  profileImageUrl: z.string().trim().url().max(500).optional().nullable().or(z.literal("")),
  // education
  educationLevel: z.string().trim().max(60).optional().nullable(),
  institution: z.string().trim().max(120).optional().nullable(),
  degree: z.string().trim().max(120).optional().nullable(),
  branch: z.string().trim().max(120).optional().nullable(),
  academicYear: z.coerce.number().int().min(1).max(10).optional().nullable(),
  graduationYear: z.coerce.number().int().min(1990).max(2100).optional().nullable(),
  // interests
  interests: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
  customInterests: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
  // career aspirations
  preferredCareer: z.string().trim().max(120).optional().nullable(),
  careerGoalText: z.string().trim().max(1000).optional().nullable(),
  experienceLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
  // learning preferences
  learningHoursPerWeek: z.coerce.number().int().min(1).max(80).optional().nullable(),
  learningStyle: z.string().trim().max(60).optional().nullable(),
  targetTimelineWeeks: z.coerce.number().int().min(1).max(104).optional().nullable(),
  // skills
  skills: z.array(skillEntrySchema).max(50).optional(),
  // onboarding meta
  onboardingStep: z.coerce.number().int().min(0).max(20).optional(),
  onboardingCompleted: z.boolean().optional(),
});