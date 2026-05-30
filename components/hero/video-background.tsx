'use client';

import React, { useEffect } from 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'dotlottie-wc': {
        src?: string;
        speed?: string | number;
        loop?: boolean;
        autoplay?: boolean;
        style?: React.CSSProperties;
        [key: string]: any;
      };
    }
  }
}

export function VideoBackground() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/@lottiefiles/dotlottie-wc@0.8.0/dist/dotlottie-wc.js';
    script.type = 'module';
    script.async = true;
    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  return (
    <>
      {/* Background gradient */}
      <div className="absolute inset-0 z-0 w-full h-full pointer-events-none bg-[#2D2040]" />

      {/* Lottie animation background */}
      <div className="absolute inset-0 z-0 w-full h-full pointer-events-none overflow-hidden">
        {React.createElement('dotlottie-wc', {
          src: 'https://lottie.host/73ba9f64-e774-4a3e-b319-ede4b38ecfc7/Ma2q9XMB6n.lottie',
          speed: '1',
          loop: true,
          autoplay: true,
          style: {
            width: '100%',
            height: '100%',
            display: 'block',
          },
        })}
      </div>

      {/* Overlay for content readability */}
      <div className="absolute inset-0 z-10 pointer-events-none" style={{ backgroundColor: 'rgba(45, 32, 64, 0.3)' }} />
    </>
  );
}
