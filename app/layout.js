import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "@fontsource/poppins/latin-800.css";
import "@fontsource/grandstander/latin-800.css";
import "./globals.css";
import { site } from "@/lib/site";

const title = "Online Trainings for Classes IX–XII | EIT Faridabad";
const description =
  "Live online trainings in cyber security, AI, 3D design and web development for school students, taught by EIT trainers and supported by student mentors.";

export const metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: site.name, locale: "en_IN", type: "website" },
};

export const viewport = { themeColor: "#b01116" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
