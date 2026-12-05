import "./globals.css";
import Navbar from "../component/Navbar";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "GustoFood",
  description: "Dünya mutfaklarından seçkin tarifler ve hızlı sipariş deneyimi.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body className="min-h-screen flex flex-col bg-[#f8fafc]">
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 2500,
            style: {
              borderRadius: "12px",
              fontSize: "14px",
              fontWeight: 600,
            },
          }}
        />
        <Navbar />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}