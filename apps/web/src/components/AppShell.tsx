import React from 'react';
import { useUiStore } from '../store/useUiStore';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileNav } from './MobileNav';

interface AppShellProps {
  children: React.ReactNode;
}

/**
 * Container layout shell adapting between full-bleed Figma Auth (WEB-01),
 * Landing overview, and full-height Workspace shell (WEB-02..07).
 * @param props Container props with dynamic children content.
 */
export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const activeView = useUiStore((state) => state.activeView);

  if (activeView === 'auth') {
    return <div className="min-h-screen bg-paper text-textMain">{children}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-paper text-textMain pb-16 md:pb-0">
      <Header />
      <main className="flex-1 flex flex-col">{children}</main>
      {activeView === 'landing' && <Footer />}
      <MobileNav />
    </div>
  );
};
