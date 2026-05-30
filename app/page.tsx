'use client';

import { HeroSection } from '@/components/hero/HeroSection';
import { SiteFooter } from '@/components/footer/SiteFooter';
import { themeTokens } from '@/theme/theme-tokens';

export default function Home() {
  return (
    <main style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      backgroundColor: themeTokens.colors.background,
      position: 'relative',
    }}>
      <HeroSection />
      <div style={{ position: 'relative', zIndex: 30, backgroundColor: themeTokens.colors.backgroundLight }}>
        <SiteFooter />
      </div>
    </main>
  );
}
