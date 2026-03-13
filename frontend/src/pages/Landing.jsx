import React, { useState, useEffect } from 'react';
import Landnavbar from '../components/landingpage/LandNavbar';
import { NAV_HEIGHT } from '../components/landingpage/LandNavbar';
import Landherosection from '../components/landingpage/HeroSection';
import LandReivew from '../components/landingpage/LandReivew';
import LandingTranstion from '../components/landingpage/LandingTranstion';
import LandSteps from '../components/landingpage/LandSteps';
import Landfeatures from '../components/landingpage/Landfeatures';
import Landfooter from '../components/landingpage/landfooter';

export const Landing = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="landing-glossy min-h-screen overflow-x-hidden">
      {/* Global glossy background layers */}
      <div className="landing-glossy-bg pointer-events-none" aria-hidden="true">
        <div className="landing-glossy-blob landing-glossy-blob-a" />
        <div className="landing-glossy-blob landing-glossy-blob-b" />
        <div className="landing-glossy-blob landing-glossy-blob-c" />
      </div>

      {/* Navbar wrapper - must not create stacking context */}
      <div className="landing-nav-host">
        <Landnavbar />
      </div>

      <main style={{ paddingTop: NAV_HEIGHT }}>
        <Landherosection scrollY={scrollY} />
        <LandingTranstion />
        <LandSteps />
        <LandingTranstion />
        <Landfeatures />
        <LandingTranstion />
        <LandReivew />
        <LandingTranstion />
        <Landfooter />
      </main>
    </div>
  );
};

export default Landing;
