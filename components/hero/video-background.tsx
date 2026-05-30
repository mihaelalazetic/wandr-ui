'use client';

export function VideoBackground() {
  return (
    <>
      {/* Animated gradient background */}
      <div
        className="absolute inset-0 z-0 w-full h-full pointer-events-none overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #2D2040 0%, #1a1030 100%)',
          animation: 'gradientShift 8s ease infinite',
        }}
      />

      {/* Optional: Add subtle noise/texture effect */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, rgba(242, 167, 195, 0.1) 0%, transparent 50%),
                           radial-gradient(circle at 80% 80%, rgba(255, 110, 180, 0.05) 0%, transparent 50%)`,
        }}
      />

      {/* Overlay for text readability */}
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{ backgroundColor: 'rgba(45, 32, 64, 0.2)' }}
      />

      {/* CSS Animation */}
      <style>{`
        @keyframes gradientShift {
          0% { background: linear-gradient(135deg, #2D2040 0%, #1a1030 100%); }
          50% { background: linear-gradient(135deg, #3a2d52 0%, #241c3a 100%); }
          100% { background: linear-gradient(135deg, #2D2040 0%, #1a1030 100%); }
        }
      `}</style>
    </>
  );
}
