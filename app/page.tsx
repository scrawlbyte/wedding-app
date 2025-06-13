import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from 'next/image';
import { authOptions } from "./api/auth/[...nextauth]/authOptions";
export default async function Home() {
  const session = await getServerSession(authOptions as any);

  if (session) redirect("/home");

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-2xl shadow-lg text-center min-w-[30vw]">
        <div className="flex flex-col gap-3 welcome">
        <Image src="/icons.png" 
  alt="Wedding" 
  width={24} 
  height={24}
/>
          <div className="my-5 log-content">
            <div>Willkommen zur</div>
            <div>XYZ-App</div>
          </div>  
          <p>
            Lorem ipsum dolor sit amet
            <br />
            consectetur adipiscin adipiscing elit.
          </p>
          <Link href="/signin">
            <button
              className="login bg-gray-500 text-white font-bold mt-5 py-3 mb-6 w-[15vw] rounded-full 
             hover:bg-gray-700 hover:scale-105 transition-all duration-300"
            >
              START
            </button>

          </Link>
        </div>
      </div>
    </div>
  );
}
