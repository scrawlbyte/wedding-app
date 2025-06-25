"use client";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import Shot from "next/image";
import Insta from "next/image";
import Galleryico from "next/image";
import { withLayout } from "../../components/withLayout";

function UploadGallery() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [albums, setAlbums] = useState<
    { albumName: string; inviteLink: string }[]
  >([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleGalleryClick = () => {
    fileInputRef.current?.click();
  };

  const handleCameraClick = () => {
    cameraInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const imageUrl = reader.result;
        console.log("Gallery Image URL:", imageUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const imageUrl = reader.result;
        console.log("Camera Image URL:", imageUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (!session && status !== "loading") {
      router.push("/login");
    } else if (session) {
      fetchAlbums();
    }
  }, [session, status, router]);

  if (!session) return null;

  const fetchAlbums = async () => {
    const res = await fetch("/api/album");
    const data = await res.json();
    if (data.success) {
      setAlbums(data.albums);
    }
  };

  return (
    <div className="h-screen overflow-y-auto bg-gray-50 flex flex-col items-center p-4 pt-20 pb-20 space-y-6">
      <div
        className="homebanner w-full min-h-screen bg-cover bg-center flex flex-col items-center sm:px-8 overflow-auto"
        style={{
          backgroundImage: "url('/gallerybanner.png')",
          backgroundPosition: "center",
        }}
      >
        <div
          className="mt-24 w-full max-w-4xl text-center home-content px-4"
          id="capture"
        >
          <div
            className="grid grid-cols-[auto_1fr] items-center gap-4 w-full cursor-pointer insert-gallery"
            onClick={handleGalleryClick}
          >
            <Galleryico
              src="/galleryicon.png"
              alt="shots"
              width={40}
              height={40}
              priority
            />
            <span>Import from gallery</span>

            {/* Hidden gallery input */}
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="black-box w-full">
              <Insta src="/instagram.png" alt="shots" width={35} height={35} />
              <p>Import from instagram</p>
            </div>

            <div className="black-box w-full">
              <button onClick={handleCameraClick}>
                <Shot src="/shot.png" alt="shots" width={32} height={27} />
              </button>
              <p>Take Shot</p>

              {/* Hidden camera input */}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                ref={cameraInputRef}
                onChange={handleCameraCapture}
                style={{ display: "none" }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withLayout(UploadGallery);
