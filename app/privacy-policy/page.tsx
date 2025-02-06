import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import PrivacyPolicy from "./_components/PrivacyPolicy";
import { authOptions } from "../api/auth/[...nextauth]/authOptions";

export default async function Policy() {
  const session = await getServerSession(authOptions as any);

  if (!session) {
     redirect("/login");
  }
  return (
    <div>
      <PrivacyPolicy />
    </div>
  );
}
