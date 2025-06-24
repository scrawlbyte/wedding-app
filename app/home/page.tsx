"use client";
import { withLayout } from "../../components/withLayout";

function HomePage() {
  return (
    <div
      className="w-full h-full bg-cover bg-center flex items-end justify-center text-center"
      style={{ backgroundImage: "url('/homebanner.png')" }}
    >
      <div className="w-full max-w-4xl px-4 pb-12">
        <h2 className="font-poiret text-xl sm:text-2xl lg:text-3xl font-normal text-white leading-relaxed">
          Hochzeitsfotos aus jedem
          <br /> Blickwinkel – direkt von euren
          <br /> Gästen
        </h2>
      </div>
    </div>
  );
}

export default withLayout(HomePage);
