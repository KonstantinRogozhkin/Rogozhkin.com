import { FC, useEffect } from 'react';
import { Articles } from '@/widgets/Articles';
import { Hero } from '@/widgets/Hero';
import { Experience } from '@/widgets/Experience';
import { Services } from '@/widgets/Services';
import { Portfolio } from '@/widgets/Portfolio';
import { Resume } from '@/widgets/Resume';
import { TopAchievements } from '@/widgets/TopAchievements/TopAchievements';
import { Contact } from '@/widgets/Contact';

const HomePage: FC = () => {
  useEffect(() => {
    // The lazy home page may mount after the browser has resolved the fragment.
    if (window.location.hash === '#articles') {
      document.getElementById('articles')?.scrollIntoView();
    }
  }, []);

  return (
    <div className="font-sans">
      <Hero />
      <TopAchievements />
      <Experience />
      <Services />
      <Portfolio />
      <Articles />
      <Resume />
      <Contact />
    </div>
  );
};

export default HomePage; 