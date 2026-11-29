import { prisma } from "@/server/db/prisma";
import type { z } from "zod";
import type { profileUpdateSchema } from "@/lib/validations/profile";
import type { Prisma } from "@prisma/client";

type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
type TxClient = Prisma.TransactionClient;

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      settings: true,
      skills: { include: { skill: true } },
    },
  });
  if (!user) return null;
  return user;
}

export async function upsertProfile(userId: string, data: ProfileUpdate) {
  return prisma.$transaction(async (tx: TxClient) => {
    // Update user name/image if provided
    if (data.name !== undefined || data.profileImageUrl !== undefined) {
      await tx.user.update({
        where: { id: userId },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.profileImageUrl !== undefined
            ? { image: data.profileImageUrl === "" ? null : data.profileImageUrl }
            : {}),
        },
      });
    }

    // Upsert profile
    const profileData = {
      location: data.location ?? undefined,
      intro: data.intro ?? undefined,
      profileImageUrl: data.profileImageUrl === "" ? null : (data.profileImageUrl ?? undefined),
      educationLevel: data.educationLevel ?? undefined,
      institution: data.institution ?? undefined,
      degree: data.degree ?? undefined,
      branch: data.branch ?? undefined,
      academicYear: data.academicYear ?? undefined,
      graduationYear: data.graduationYear ?? undefined,
      interests: data.interests ?? undefined,
      customInterests: data.customInterests ?? undefined,
      preferredCareer: data.preferredCareer ?? undefined,
      careerGoalText: data.careerGoalText ?? undefined,
      experienceLevel: data.experienceLevel ?? undefined,
      learningHoursPerWeek: data.learningHoursPerWeek ?? undefined,
      learningStyle: data.learningStyle ?? undefined,
      targetTimelineWeeks: data.targetTimelineWeeks ?? undefined,
      onboardingStep: data.onboardingStep ?? undefined,
      onboardingCompleted: data.onboardingCompleted ?? undefined,
    };

    // Remove undefined keys
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(profileData)) {
      if (v !== undefined) clean[k] = v;
    }

    // compute profile completion
    const completion = computeCompletion({ ...data });

    const profile = await tx.studentProfile.upsert({
      where: { userId },
      create: {
        userId,
        ...clean,
        profileCompletion: completion,
      },
      update: {
        ...clean,
        profileCompletion: completion,
      },
    });

    // Handle skills
    if (data.skills) {
      // Remove existing self-reported skills? Keep assessed; for self-reported, replace.
      // We'll delete SELF_REPORTED student skills for this user then recreate.
      await tx.studentSkill.deleteMany({
        where: { userId, source: "SELF_REPORTED" },
      });
      for (const entry of data.skills) {
        const slug = slugify(entry.name);
        if (!slug) continue;
        const skill = await tx.skill.upsert({
          where: { slug },
          create: { slug, name: entry.name.trim(), category: "General" },
          update: { name: entry.name.trim() },
        });
        await tx.studentSkill.create({
          data: {
            userId,
            skillId: skill.id,
            proficiency: entry.proficiency,
            yearsExperience: entry.yearsExperience ?? null,
            source: "SELF_REPORTED",
          },
        });
      }
    }

    return profile;
  });
}

function computeCompletion(data: ProfileUpdate): number {
  const checks = [
    Boolean(data.name),
    Boolean(data.location),
    Boolean(data.intro),
    Boolean(data.educationLevel || data.degree || data.institution),
    (data.interests?.length ?? 0) > 0 || (data.customInterests?.length ?? 0) > 0,
    Boolean(data.preferredCareer || data.careerGoalText),
    Boolean(data.learningHoursPerWeek),
    (data.skills?.length ?? 0) > 0,
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}