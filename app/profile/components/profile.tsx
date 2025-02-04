"use client";

interface UserProfileProps {
  onClose: () => void;
}

export default function UserProfile({ onClose }: UserProfileProps) {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-white text-black p-6">
      <h2 className="text-3xl font-bold">User Profile</h2>
      <p className="text-lg mt-2">Welcome to your profile section!</p>
      <button
        onClick={onClose}
        className="mt-4 px-6 py-2 bg-red-500 text-white font-bold rounded-lg"
      >
        Go Back
      </button>
    </div>
  );
}
