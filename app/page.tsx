import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "./api/auth/[...nextauth]/authOptions";

export default async function Home() {
  const session = await getServerSession(authOptions as any);

  if (session) redirect("/dashboard");

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-2xl shadow-lg text-center min-w-[30vw]">
        <div className="flex flex-col gap-3">
          <div className="text-2xl my-5">
            <div>Willkommen zur</div>
            <div>XYZ-App</div>
          </div>
          <div>
            Lorem ipsum dolor sit amet
            <br />
            consectetur adipiscin adipiscing elit.
          </div>
          <Link href="/login">
            <button
              className="bg-gray-500 text-white font-bold mt-5 py-3 mb-6 w-[15vw] rounded-full 
             hover:bg-gray-700 hover:scale-105 transition-all duration-300"
            >
              Start
            </button>

          </Link>
        </div>
      </div>
    </div>
  );
}
