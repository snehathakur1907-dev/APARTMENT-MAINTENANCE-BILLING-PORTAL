const AnimatedBackground = () => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="animated-orb left-[8%] top-[10%] h-56 w-56 bg-[rgba(124,106,247,0.28)] animate-float" />
      <div className="animated-orb right-[10%] top-[18%] h-72 w-72 bg-[rgba(79,195,247,0.18)] animate-pulseSlow" />
      <div className="animated-orb bottom-[12%] left-[22%] h-80 w-80 bg-[rgba(124,106,247,0.16)] animate-drift" />
      <div className="animated-orb bottom-[10%] right-[12%] h-64 w-64 bg-[rgba(2,136,209,0.16)] animate-float" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.08),_transparent_32%)] dark:bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.08),_transparent_32%)]" />
    </div>
  );
};

export default AnimatedBackground;
