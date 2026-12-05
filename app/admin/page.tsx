import { getOwnerOverview } from "@/app/actions/admin";
import { AdminOverview } from "@/components/AdminOverview";
import { StaffPinGate } from "@/components/StaffPinGate";
import { isStaffAuthenticated } from "@/lib/staff-auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isStaffAuthenticated();

  if (!authenticated) {
    return (
      <StaffPinGate
        title="ยืนยันตัวตนเจ้าของร้าน / พนักงาน"
        subtitle="กรอกรหัส PIN 6 หลักเพื่อดูภาพรวมระบบสมาชิก"
      />
    );
  }

  const overview = await getOwnerOverview();

  return (
    <AdminOverview
      initialData={overview.success ? (overview.data ?? null) : null}
      initialError={overview.success ? null : (overview.error ?? null)}
    />
  );
}
