export interface UserProfile {
  name: string;
  gradeLevel: string;
}

function profileKey(uid: string) {
  return `civic-profile-${uid}`;
}

export function loadProfile(uid: string): UserProfile | null {
  try {
    const raw = localStorage.getItem(profileKey(uid));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveProfile(uid: string, profile: UserProfile): void {
  localStorage.setItem(profileKey(uid), JSON.stringify(profile));
}

export function isProfileComplete(profile: UserProfile | null): boolean {
  return Boolean(profile?.name?.trim() && profile?.gradeLevel?.trim());
}

export const gradeOptions = [
  { value: "9", label: "9th Grade" },
  { value: "10", label: "10th Grade" },
  { value: "11", label: "11th Grade" },
  { value: "12", label: "12th Grade" },
];

export function gradeLabel(value: string): string {
  return gradeOptions.find((g) => g.value === value)?.label || `${value}th Grade`;
}
