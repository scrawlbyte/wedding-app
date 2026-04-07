import { AuthProvider } from "./Providers";
import "./globals.css";
import { Inter, Poiret_One } from "next/font/google";
import StatusBarInit from "../components/StatusBarInit";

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
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
        <meta name="color-scheme" content="light" />
        <meta name="theme-color" content="#FEF3C7" />
      </head>
      <body className={inter.className}>
        <StatusBarInit />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
