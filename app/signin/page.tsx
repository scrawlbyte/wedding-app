import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import LoginForm from "./_components/SigninForm";
import { authOptions } from "../api/auth/[...nextauth]/authOptions";
import SigninForm from "./_components/SigninForm";

export default async function SignIn() {
  const session = await getServerSession(authOptions as any);

  if (session) redirect("/home");

  return (
    <div>
     <SigninForm/>
    </div>
  );
}

