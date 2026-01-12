import { AuthProvider } from "./Providers";
import "./globals.css";
import { Inter, Poiret_One } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });
const poiretOne = Poiret_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-poiret",
});
export const metadata = {
  title: "Your Wedding Film",
  description: "Your Wedding Film",
  // Icons are auto-detected from app/icon.png and app/apple-icon.png
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={poiretOne.variable}>
      
      <body className={inter.className}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
