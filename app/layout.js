import { AuthProvider } from "./Providers";
import "./globals.css";
import { Inter, Poiret_One, Mulish  } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });
const mulish = Mulish({
  subsets: ["latin"],
  weight: ["300","400", "600"], // Choose the weights you need
  variable: "--font-mulish", // Optional: define a CSS variable
});
const poiretOne = Poiret_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-poiret",
});
export const metadata = {
  title: "Wedding App",
  description: "Wedding App",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poiretOne.variable} ${mulish.variable}`}>
      
      <body className={inter.className}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
