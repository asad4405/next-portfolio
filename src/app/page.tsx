import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Stack from "@/components/Stack";
import Experience from "@/components/Experience";
import Education from "@/components/Education";
import BlogSection from "@/components/blog/BlogSection";
import Connect from "@/components/Connect";
import Footer from "@/components/Footer";
import { getCachedHomeBlogs } from "@/services/blog.service";
import { getCachedSiteSettings } from "@/services/settings.service";

export default async function Home() {
  const settings = await getCachedSiteSettings();
  const homeBlogs = await getCachedHomeBlogs(settings.homeBlogLimit);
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
        <BlogSection posts={homeBlogs} />
        <Connect />
      </main>
      <Footer logo={logo} siteName={settings.siteName} />
    </>
  );
}
