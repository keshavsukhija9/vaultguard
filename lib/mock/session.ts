import { cookies } from "next/headers";
import type { AppUser } from "@/lib/mock/user";

const MOCK_COOKIE = "vaultguard_mock";
const MOCK_EMAIL_COOKIE = "vaultguard_mock_email";

export async function getMockUser(): Promise<AppUser | null> {
  const store = await cookies();
  if (store.get(MOCK_COOKIE)?.value !== "1") {
    return null;
  }
  const raw = store.get(MOCK_EMAIL_COOKIE)?.value;
  if (!raw) {
    return null;
  }
  try {
    const email = decodeURIComponent(raw);
    return { id: "mock-user", email };
  } catch {
    return null;
  }
}
