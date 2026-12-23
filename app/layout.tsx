import "./globals.css";

import { Footer, NavBar } from "@components";

export const metadata = {
  title: "Auto Styx",
  description: "Discover world's best car showcase application",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="relative" suppressHydrationWarning>
        <NavBar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
