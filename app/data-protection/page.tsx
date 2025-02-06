import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import DataProtection from "./_components/DataProtection";
import { authOptions } from "../api/auth/[...nextauth]/authOptions";

export default async function DataProtectionComponent() {
  const session = await getServerSession(authOptions as any);

  if (!session) redirect("/login");

  return (
    <div>
      <DataProtection />
    </div>
  );
}
