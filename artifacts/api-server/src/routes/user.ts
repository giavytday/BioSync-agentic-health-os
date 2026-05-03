import { Router, type IRouter } from "express";
import { db, userProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();
const DEMO_USER_ID = "demo-user-1";

async function getOrCreateProfile() {
  const [existing] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.id, DEMO_USER_ID))
    .limit(1);

  if (existing) return existing;

  const [created] = await db
    .insert(userProfilesTable)
    .values({ id: DEMO_USER_ID })
    .returning();

  return created;
}

router.get("/user/profile", async (req, res): Promise<void> => {
  const profile = await getOrCreateProfile();
  res.json(profile);
});

router.put("/user/profile", async (req, res): Promise<void> => {
  const {
    name,
    primaryGoal,
    connectedDevice,
    onboardingCompleted,
    // ── N=1 Baseline fields ──
    age,
    sex,
    weightLbs,
    heightInches,
    activityBaseline,
    dietaryPreference,
    dietaryRestrictions,
    culinaryFlexibility,
  } = req.body as {
    name?: string;
    primaryGoal?: string;
    connectedDevice?: string;
    onboardingCompleted?: boolean;
    age?: number;
    sex?: string;
    weightLbs?: number;
    heightInches?: number;
    activityBaseline?: string;
    dietaryPreference?: string;
    dietaryRestrictions?: string[];
    culinaryFlexibility?: number;
  };

  await getOrCreateProfile();

  const [updated] = await db
    .update(userProfilesTable)
    .set({
      ...(name                !== undefined && { name }),
      ...(primaryGoal         !== undefined && { primaryGoal }),
      ...(connectedDevice     !== undefined && { connectedDevice }),
      ...(onboardingCompleted !== undefined && { onboardingCompleted }),
      ...(age                 !== undefined && { age }),
      ...(sex                 !== undefined && { sex }),
      ...(weightLbs           !== undefined && { weightLbs }),
      ...(heightInches        !== undefined && { heightInches }),
      ...(activityBaseline    !== undefined && { activityBaseline }),
      ...(dietaryPreference   !== undefined && { dietaryPreference }),
      ...(dietaryRestrictions !== undefined && { dietaryRestrictions }),
      ...(culinaryFlexibility !== undefined && { culinaryFlexibility }),
      updatedAt: new Date(),
    })
    .where(eq(userProfilesTable.id, DEMO_USER_ID))
    .returning();

  res.json(updated);
});

export default router;
