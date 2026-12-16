export function buildMockProfile(overrides?: Partial<{
  id: string;
  full_name: string;
  phone_e164: string;
  role: string;
  tenant_id: string | null;
}>) {
  return {
    id: "00000000-0000-0000-0000-000000000099",
    full_name: "Test User",
    phone_e164: "+2348012345678",
    role: "user",
    tenant_id: null,
    ...overrides,
  };
}
