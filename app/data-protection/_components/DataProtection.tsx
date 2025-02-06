"use client";
import { useRouter } from "next/navigation";
import { HiArrowLeft } from "react-icons/hi";
export default function DataProtection() {
  const router = useRouter();

  return (
    <>
    <div className="mt-10 ms-7 text-gray-400"><p onClick={() => {
            router.push("/profile")}} className="inline-block">
      <HiArrowLeft className="text-xl" />
      </p></div>
      <div className="p-9 text-gray-400">
        <p className="font-bold text-black mb-1">Lorem ipsum</p>
        Lorem ipsum, dolor sit amet consectetur adipisicing elit. Perferendis, fuga tempora earum veritatis neque nesciunt numquam aliquam at modi, aliquid ipsum fugiat molestiae doloremque sed, qui error dolorum maiores veniam.
        Dolor, libero nam veritatis tenetur quam maiores velit blanditiis perferendis architecto, reiciendis, alias aliquam recusandae veniam tempora harum praesentium officia quibusdam doloribus et saepe deserunt. Minus tempora quo fuga dolor!
      </div>
      <div className="p-10  text-gray-400">
        Lorem ipsum, dolor sit amet consectetur adipisicing elit. Perferendis, fuga tempora earum veritatis neque nesciunt numquam aliquam at modi, aliquid ipsum fugiat molestiae doloremque sed, qui error dolorum maiores veniam.
        Dolor, libero nam veritatis tenetur quam maiores velit blanditiis perferendis architecto, reiciendis, alias aliquam recusandae veniam tempora harum praesentium officia quibusdam doloribus et saepe deserunt. Minus tempora quo fuga dolor!
      </div>
      <div className="p-10  text-gray-400">
        Lorem ipsum, dolor sit amet consectetur adipisicing elit. Perferendis, fuga tempora earum veritatis neque nesciunt numquam aliquam at modi, aliquid ipsum fugiat molestiae doloremque sed, qui error dolorum maiores veniam.
        Dolor, libero nam veritatis tenetur quam maiores velit blanditiis perferendis architecto, reiciendis, alias aliquam recusandae veniam tempora harum praesentium officia quibusdam doloribus et saepe deserunt. Minus tempora quo fuga dolor!
      </div>
      <div className="p-10 text-gray-400">
        Lorem ipsum, dolor sit amet consectetur adipisicing elit. Perferendis, fuga tempora earum veritatis neque nesciunt numquam aliquam at modi, aliquid ipsum fugiat molestiae doloremque sed, qui error dolorum maiores veniam.
        Dolor, libero nam veritatis tenetur quam maiores velit blanditiis perferendis architecto, reiciendis, alias aliquam recusandae veniam tempora harum praesentium officia quibusdam doloribus et saepe deserunt. Minus tempora quo fuga dolor!

      </div>
    </>
  )
}