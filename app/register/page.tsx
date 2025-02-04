import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "../api/auth/[...nextauth]/route";
import RegisterForm from "./_components/RegisterForm";

export default async function Register() {
  const session = await getServerSession(authOptions as any);

  if (session) redirect("/dashboard");

  return (
    <>
      <RegisterForm />
    </>
  );
}
