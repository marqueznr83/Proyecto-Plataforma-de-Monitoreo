import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata = {
  title: "Casa Nelson Márquez | Monitoreo Solar Growatt",
  description:
    "Sistema de monitoreo en tiempo real e histórico para inversor fotovoltaico Growatt SPF 5000 ES. Optimizado para móvil y escritorio.",
  keywords: ["Growatt", "Inversor Solar", "Energía Solar", "Monitoreo Fotovoltaico", "SPF 5000 ES"],
  authors: [{ name: "Sr. Nelson" }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`dark h-full ${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-full flex flex-col antialiased selection:bg-sky-500/25">
        {children}
      </body>
    </html>
  );
}
