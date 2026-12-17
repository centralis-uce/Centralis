import React from 'react';
import { Hero } from '../components/Hero';
import { CourseInfo } from '../components/CourseInfo';

/**
 * Public institutional landing page composed of Hero and CourseInfo sections.
 */
export const LandingPage: React.FC = () => {
  return (
    <div>
      <Hero />
      <CourseInfo />
    </div>
  );
};
