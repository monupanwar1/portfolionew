import Aboutme from '@/components/Aboutme';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import Herosection from '@/components/Herosection';
import SelectedWorks from '@/components/SelectedWorks';
import ServicesSection from '@/components/ServiceSection';
import SkillsSection from '@/components/SkillsSection';
import { getPortfolioData } from '@/lib/portfolio-data';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const data = await getPortfolioData();

  return (
    <main className='cursor-pointer'>
      <Header resumeUrl={data.profile.resumeUrl} />
      <Herosection profile={data.profile} />
      <ServicesSection services={data.services} />
      <SelectedWorks projects={data.projects} />
      <SkillsSection skills={data.skills} />
      <Aboutme experiences={data.experiences} profile={data.profile} />
      <ContactSection />
      <Footer profile={data.profile} />
    </main>
  );
}
