import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import RegisterForm from "./_components/RegisterForm";
import { authOptions } from "../api/auth/[...nextauth]/authOptions";

export default async function Register() {
  const session = await getServerSession(authOptions as any);

  if (session) redirect("/dashboard");

  return (
    <>
      <RegisterForm />
    </>
  );
}
