import Contact from "@/components/home/contact";
import Experience from "@/components/home/experience";
import Hackathons from "@/components/home/hackathons";
import Hero from "@/components/home/hero";
import Socials from "@/components/home/socials";
import Work from "@/components/home/work";
import Writing from "@/components/home/writing";
import SectionIndex from "@/components/site/section-index";
import { getPostsByType } from "@/app/blogs/utils";
import { getIntroScene } from "@/lib/intro-scene";
import { getProfilePageSchema } from "@/lib/jsonLd";
import { buildMetadata } from "@/lib/metadata";
import { getSiteConfig } from "@/lib/r2Client";
import { getSocials } from "@/lib/socials";

export const revalidate = 3600;

export async function generateMetadata() {
  const config = await getSiteConfig();
  return buildMetadata({ path: "/", config });
}

const LATEST_POSTS = 4;

export default async function Home() {
  const config = await getSiteConfig();
  const { sections } = config.home;
  // Personal posts stay on /blogs; the home page shows technical writing only.
  const [{ technical: posts }, scene] = await Promise.all([
    getPostsByType(config.writing.external),
    getIntroScene(config.assets.introScene),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getProfilePageSchema(config)) }}
      />
      <Hero identity={config.identity} home={config.home} art={config.assets.introArt} scene={scene} />
      <Work />
      <Experience />
      <Hackathons />
      <Writing
        posts={posts.slice(0, LATEST_POSTS)}
        total={posts.length}
        title={sections.writing.title}
      />
      <Socials
        socialsMap={config.socials}
        title={sections.socials.title}
        fallbackAvatar={config.identity.photo.dark}
      />
      <Contact
        contact={config.contact}
        title={sections.contact.title}
        copy={config.home.contact}
      />
      <SectionIndex
        items={[
          { id: "intro", label: "Intro", show: true },
          { id: "work", label: sections.work.title, show: config.projects.some((p) => p.featured) },
          { id: "experience", label: sections.experience.title, show: config.experiences.length > 0 },
          { id: "hackathons", label: sections.hackathons.title, show: config.hackathons.length > 0 },
          { id: "writing", label: sections.writing.title, show: posts.length > 0 },
          { id: "socials", label: sections.socials.title, show: getSocials("size-4", config.socials).length > 0 },
          { id: "contact", label: sections.contact.short, show: true },
        ]
          .filter((item) => item.show)
          .map(({ id, label }) => ({ id, label }))}
      />
    </>
  );
}
