import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Marcellus } from "next/font/google";
import { IntroSplash } from "@/components/IntroSplash";
import { CartProvider } from "@/lib/cart/CartContext";
import "./globals.css";

const marcellus = Marcellus({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-marcellus",
});
const cormorant = Cormorant_Garamond({
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-cormorant",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Whimsy by Rashmi",
  description:
    "Little sparks of everyday luxury — affordable jewellery, packed with love by Rashmi.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${marcellus.variable} ${cormorant.variable} ${inter.variable}`}
    >
      <body className="bg-ivory font-body text-charcoal antialiased">
        <IntroSplash />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
