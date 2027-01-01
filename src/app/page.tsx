import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Stack from "@/components/Stack";
import Experience from "@/components/Experience";
import Education from "@/components/Education";
import Connect from "@/components/Connect";
import Footer from "@/components/Footer";
import { getCachedSiteSettings } from "@/services/settings.service";

export default async function Home() {
  const settings = await getCachedSiteSettings();
  const logo = {
    lightSrc: settings.logoLightUrl,
    darkSrc: settings.logoDarkUrl,
    alt: settings.logoAlt || settings.siteName,
  };

  return (
    <>
      <Navbar logo={logo} />
      <main id="main" className="flex-1">
        <Hero />
        <About />
        <Stack />
        <Experience />
        <Education />
        <Connect />
      </main>
      <Footer logo={logo} siteName={settings.siteName} />
    </>
  );
}
