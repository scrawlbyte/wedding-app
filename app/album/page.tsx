"use client";
import { useRouter } from "next/navigation";
import { withLayout } from "../../components/withLayout";

function AlbumPage() {
  const router = useRouter();

  const handleNavigate = () => {
    router.push("/template");
  };
  return (
    <div
      className="w-full h-screen bg-cover bg-center flex flex-col items-center justify-between text-center"
      style={{ backgroundImage: "url('/album.png')" }}
    >
      <div className="w-full max-w-3xl px-6 pt-20 text-white font-poiret">
        <p className="text-lg sm:text-xl lg:text-2xl">
          Spart euch den Fotografen – eure Gäste
          <br />
          halten die schönsten Momente fest, per QR
          <br />
          Code vereint in einer einzigartigen
          <br />
          Erinnerung und ein unvergessliches
          <br />
          Videoclip
        </p>
      </div>

      <div className="absolute bottom-24">
        <button
          onClick={handleNavigate}
          className="bg-[#333333] text-white font-poiret text-lg px-8 py-3 rounded-xl  transition"
        >
          Jetzt hochladen
        </button>
      </div>
    </div>
  );
}

export default withLayout(AlbumPage);
