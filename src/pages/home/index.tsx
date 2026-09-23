import { FC } from 'react';
import { Hero } from '@/widgets/Hero';
import { Experience } from '@/widgets/Experience';
import { Services } from '@/widgets/Services';
import { Portfolio } from '@/widgets/Portfolio';
import { Resume } from '@/widgets/Resume';
import { TopAchievements } from '@/widgets/TopAchievements/TopAchievements';
import { Contact } from '@/widgets/Contact';

const HomePage: FC = () => {
  return (
    <div className="font-sans">
      <Hero />
      <TopAchievements />
      <Experience />
      <Services />
      <Portfolio />
      <Resume />
      <Contact />
    </div>
  );
};

export default HomePage; 