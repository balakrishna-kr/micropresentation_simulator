import "./globals.css";
import DeviceGate from "@/components/DeviceGate";

export const metadata = {
  title: "AI Simulator: practice micropresentations with AI",
  description:
    "An AI micropresentation simulator. It interviews you, times you, watches you speak, then scores you out of 10. Real-time AI analysis of speech, facial expressions, and body language.",
  keywords: [
    "AI simulator",
    "micro presentation",
    "presentation practice",
    "AI coach",
    "speech analysis",
    "interview practice",
    "management admissions",
  ],
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <DeviceGate>{children}</DeviceGate>
      </body>
    </html>
  );
}
