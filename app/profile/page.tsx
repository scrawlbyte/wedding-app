import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Profile from "./_components/Profile";
import { authOptions } from "../api/auth/[...nextauth]/authOptions";

export default async function Home() {
  const session = await getServerSession(authOptions as any);

  if (!session) {
     redirect("/login");
  }
  return (
    <div>
      <Profile />
    </div>
  );
}
