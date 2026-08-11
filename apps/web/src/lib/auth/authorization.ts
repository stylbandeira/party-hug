import type { UserProfile } from "./types";

export function isProfileAllowed(
  userType: UserProfile | null,
  allowedProfiles?: readonly UserProfile[],
): boolean {
  return !allowedProfiles || (userType !== null && allowedProfiles.includes(userType));
}
