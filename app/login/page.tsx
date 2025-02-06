import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import LoginForm from "./_components/LoginForm";
import { authOptions } from "../api/auth/[...nextauth]/authOptions";

export default async function Login() {
  const session = await getServerSession(authOptions as any);

  if (session) redirect("/dashboard");

  return (
    <div>
      <LoginForm />
    </div>
  );
}

