import { connectDB } from "@/lib/mongodb";
import { getProfile } from "./profile.service";
import { listStacks } from "./stack.service";
import { listExperiences } from "./experience.service";
import { listEducation } from "./education.service";
import { listTrainings } from "./training.service";

export async function getHomepageData() {
  await connectDB();

  const [profile, stacks, experiences, education, trainings] =
    await Promise.all([
      getProfile(),
      listStacks(),
      listExperiences(),
      listEducation(),
      listTrainings(),
    ]);

  return {
    profile,
    stacks,
    experiences,
    education,
    trainings,
  };
}
