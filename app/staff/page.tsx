import { StaffPinGate } from "@/components/StaffPinGate";
import { StaffWorkspace } from "@/components/StaffWorkspace";
import { isStaffAuthenticated } from "@/lib/staff-auth";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const authenticated = await isStaffAuthenticated();

  if (!authenticated) {
    return <StaffPinGate />;
  }

  return <StaffWorkspace />;
}
