import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { authOptions } from "./api/auth/[...nextauth]/authOptions";

export default async function Home() {
  const session = await getServerSession(authOptions as any);

  if (session) redirect("/home");

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 md:-top-40 -right-20 md:-right-40 w-40 md:w-80 h-40 md:h-80 bg-amber-100 rounded-full mix-blend-multiply filter blur-xl opacity-20"></div>
        <div className="absolute -bottom-20 md:-bottom-40 -left-20 md:-left-40 w-40 md:w-80 h-40 md:h-80 bg-orange-100 rounded-full mix-blend-multiply filter blur-xl opacity-20"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 md:w-96 h-48 md:h-96 bg-yellow-100 rounded-full mix-blend-multiply filter blur-xl opacity-15"></div>
      </div>

      <div className="relative z-10 w-full max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl animate-fade-in">
        <div className="bg-white/95 backdrop-blur-lg rounded-2xl md:rounded-3xl shadow-xl p-6 md:p-8 border border-amber-100/50 text-center">
          {/* Logo */}
          <div className="flex justify-center mb-4 md:mb-6">
            <Image
              src="/weddingLogo.png"
              alt="Wedding Logo"
              width={180}
              height={180}
              className="w-32 h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 object-contain"
            />
          </div>

          {/* Welcome Content */}
          <div className="space-y-4 md:space-y-6">
            <div className="space-y-2 md:space-y-3">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-amber-700 to-orange-700 bg-clip-text text-transparent leading-tight">
                Willkommen zur
                <br />
                <span className="text-3xl md:text-4xl lg:text-5xl">Hochzeits-App</span>
              </h1>
            </div>

            <p className="text-gray-600 text-base md:text-lg font-bold leading-relaxed max-w-xs md:max-w-sm mx-auto">
              Ihre Liebe, unvergessen eingefangen.
            </p>

            <p className="text-gray-600 text-sm md:text-base lg:text-lg leading-relaxed max-w-xs md:max-w-sm mx-auto">
              Professionelle Hochzeitsvideografie, die Ihre wertvollsten Momente für die Ewigkeit bewahrt
            </p>

            {/* Stats Section */}
            <div className="grid grid-cols-3 gap-2 md:gap-4 py-3 md:py-4">
              <div className="text-center">
                <div className="text-lg md:text-xl lg:text-2xl font-bold text-amber-600">100+</div>
                <div className="text-xs text-gray-500 uppercase tracking-wide leading-tight">Glückliche Paare</div>
              </div>
              <div className="text-center">
                <div className="text-lg md:text-xl lg:text-2xl font-bold text-amber-600">5+</div>
                <div className="text-xs text-gray-500 uppercase tracking-wide leading-tight">Jahre Erfahrung</div>
              </div>
              <div className="text-center">
                <div className="text-lg md:text-xl lg:text-2xl font-bold text-amber-600">4K</div>
                <div className="text-xs text-gray-500 uppercase tracking-wide leading-tight">Ultra HD Qualität</div>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-3 md:pt-4">
              <Link href="/login" className="block">
                <button className="group relative w-full py-3 md:py-4 px-6 md:px-8 rounded-xl font-bold text-gray-800 text-lg md:text-xl shadow-lg transition-all duration-300 bg-gradient-to-r from-amber-200 to-orange-200 hover:from-amber-300 hover:to-orange-300 hover:shadow-xl border border-amber-300 hover:-translate-y-1 active:scale-95">
                  <span className="relative z-10">Jetzt Starten</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"></div>
                </button>
              </Link>
            </div>

            {/* Additional Info */}
            <div className="pt-2">
              <p className="text-xs md:text-sm text-gray-500">
                Noch kein Konto?{' '}
                <Link
                  href="/register"
                  className="text-amber-600 hover:text-amber-700 font-medium transition-colors duration-300 hover:underline">
                  Jetzt registrieren
                </Link>
              </p>
            </div>

            {/* Support / Feedback */}
            <div className="pt-3">
              <p className="text-xs md:text-sm text-gray-500">
                Need help or want to share feedback?{' '}
                <Link
                  href="/support?mode=support"
                  className="text-amber-600 hover:text-amber-700 font-medium transition-colors duration-300 hover:underline"
                >
                  Support & Feedback
                </Link>
              </p>
            </div>

            <div className="pt-1">
              <p className="text-xs md:text-sm text-gray-500">
                Prefer feedback only?{' '}
                <Link
                  href="/support?mode=feedback"
                  className="text-amber-600 hover:text-amber-700 font-medium transition-colors duration-300 hover:underline"
                >
                  Send Feedback
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
