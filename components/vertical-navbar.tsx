"use client";
import { useRouter } from "next/navigation";

interface NavbarProps {
  isVisible: boolean;
  onClose: () => void;
}

export default function Navbar({ isVisible, onClose }: NavbarProps) {
  const router = useRouter();

  if (!isVisible) return null;

  const handleNavigate = (path: string) => {
    router.push(path);
    onClose(); // Optional: close navbar after navigation
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 text-white py-6 px-4 flex-col justify-between h-screen w-64 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <h2 className="text-lg font-semibold mb-6">Menu</h2>

          <button
            onClick={() => handleNavigate("/marriage-info")}
            className="block w-full text-left py-2 px-2 bg-gray-800 rounded"
          >
            Marriage Info
          </button>
        </div>

        <p className="text-sm text-gray-400 mt-10">APP version: v1.0</p>
      </div>
    </div>
  );
}
