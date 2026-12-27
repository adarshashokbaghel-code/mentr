import { User, type IUser } from "../models/User";
import { isMentrPremiumActive } from "../services/premium-mentor-billing";

export const NEED_PREMIUM = "NEED_PREMIUM";
export const NEED_PREMIUM_MESSAGE =
  "Premium at ₹199/month lets you see the parent who asked and reply.";

export async function tutorHasInboundPremium(userId: string): Promise<boolean> {
  const user = await User.findById(userId).select(
    "mentrPremium premiumMentorStatus",
  );
  if (!user) return false;
  return isMentrPremiumActive(user as Pick<IUser, "mentrPremium" | "premiumMentorStatus">);
}

export function lockedParentLabel(): string {
  return "New parent request";
}
