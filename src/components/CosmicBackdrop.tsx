import React from 'react';

export const CosmicBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none bg-[#161616]"
    >
      <div className="absolute inset-0 omnitrix-grid opacity-80" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 45% at 50% 0%, rgba(145, 255, 22, 0.09) 0%, transparent 65%), radial-gradient(circle at 50% 100%, rgba(55, 55, 55, 0.35) 0%, transparent 60%)',
        }}
      />
    </div>
  );
};
