"use client";
import { useRouter } from "next/navigation";

interface NavbarProps {
  isVisible: boolean;
  onClose: () => void; // ✅ Navbar close karne ka function as prop
}

export default function Navbar({ isVisible, onClose }: NavbarProps) {
  const router = useRouter();

  if (!isVisible) return null; // ✅ Agar false hai toh kuch render nahi hoga

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex" // ✅ Full-screen overlay
      onClick={onClose} // ✅ Background click hone pe close ho jayega
    >
      {/* Sidebar */}
      <div
        className="bg-gray-900 text-white py-6 px-4 flex-col justify-between h-screen w-64 relative"
        onClick={(e) => e.stopPropagation()} // ✅ Sidebar pe click hone par kuch nahi hoga
      >
        <p>APP version: v1.0</p>
      </div>
    </div>
  );
}
