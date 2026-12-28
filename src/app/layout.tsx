import type { Metadata } from "next";
import { Merriweather, Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700", "800"],
});

const merriweather = Merriweather({
  subsets: ["latin"],
  variable: "--font-merriweather",
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "Rama Vadapav — Swad Jo Dil Ko Chhu Jaye",
    template: "%s | Rama Vadapav",
  },
  description:
    "Rama Vadapav, Manjalpur Vadodara — freshly made vada pav, Kutchi dabeli, fries, pizza, burgers, frankies and thick shakes prepared with Amul Butter & Amul Paneer.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${merriweather.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
