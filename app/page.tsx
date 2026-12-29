import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { Stats } from "@/components/sections/Stats";
import { LogoBanner } from "@/components/sections/LogoBanner";
import { Approach } from "@/components/sections/Approach";
import { Showreel } from "@/components/sections/Showreel";
import { ServiceList } from "@/components/sections/ServiceList";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Testimonials } from "@/components/sections/Testimonials";
import { AboutTeam } from "@/components/sections/AboutTeam";
import { VideoCheck } from "@/components/sections/VideoCheck";
import { ServiceFaq } from "@/components/services/ServiceFaq";
import { JsonLd } from "@/components/seo/JsonLd";
import { Contact } from "@/components/sections/Contact";
import { FloatingContact } from "@/components/ui/FloatingContact";
import { LANDING } from "@/lib/content/landing";
import { SERVICES } from "@/lib/content/services";
import { faqGraph } from "@/lib/seo";

export default function Home() {
  const data = LANDING;

  return (
    <>
      <JsonLd data={faqGraph(data.faq)} />
      <Header />
      <main id="main-content" className="bg-makec-dark min-h-screen text-white overflow-x-hidden">
        <Hero data={data.hero} />
        <Stats data={data.stats} />
        <LogoBanner />
        <Showreel data={data.showreel} />
        <Approach data={data.approach} />
        <ServiceList services={SERVICES} />
        <SelectedWork />
        <Testimonials data={data.testimonials} />
        <AboutTeam data={data.about} />
        <VideoCheck />
        <ServiceFaq faq={data.faq} />
        <Contact data={data.contact} />
      </main>
      <FloatingContact data={data.contact} />
      <Footer />
    </>
  );
}
