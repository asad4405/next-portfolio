import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Stack from "@/components/Stack";
import ProjectSection from "@/components/projects/ProjectSection";
import Experience from "@/components/Experience";
import Education from "@/components/Education";
import BlogSection from "@/components/blog/BlogSection";
import Connect from "@/components/Connect";
import Footer from "@/components/Footer";
import { getCachedHomeBlogs } from "@/services/blog.service";
import { getCachedHomepageData } from "@/services/homepage.service";
import { getCachedHomeProjects } from "@/services/project.service";
import { getCachedSiteSettings } from "@/services/settings.service";

export default async function Home() {
  const [settings, homepage] = await Promise.all([
    getCachedSiteSettings(),
    getCachedHomepageData(),
  ]);
  const [homeProjects, homeBlogs] = await Promise.all([
    getCachedHomeProjects(settings.homeProjectLimit),
    getCachedHomeBlogs(settings.homeBlogLimit),
  ]);

  const logo = {
    lightSrc: settings.logoLightUrl,
    darkSrc: settings.logoDarkUrl,
    alt: settings.logoAlt || settings.siteName,
  };

  return (
    <>
      <Navbar logo={logo} />
      <main id="main" className="flex-1">
        <Hero profile={homepage.profile} />
        <About profile={homepage.profile} />
        <Stack items={homepage.stacks} />
        <ProjectSection projects={homeProjects} />
        <Experience items={homepage.experiences} />
        <Education
          education={homepage.education}
          trainings={homepage.trainings}
        />
        <BlogSection posts={homeBlogs} />
        <Connect profile={homepage.profile} />
      </main>
      <Footer
        logo={logo}
        siteName={homepage.profile.footer.copyrightName || settings.siteName}
        tagline={homepage.profile.footer.tagline}
      />
    </>
  );
}
