interface AnnouncementBarProps {
  onClick: () => void;
}

export function AnnouncementBar({ onClick }: AnnouncementBarProps) {
  return (
    <div 
      className="relative overflow-hidden cursor-pointer group bg-white border-b-4 border-black"
      onClick={onClick}
      style={{
        transform: 'rotate(-1deg)',
        transformOrigin: 'center',
        margin: '-10px -100vw 20px -100vw',
        padding: '15px 100vw',
        width: '200vw',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}
      data-testid="announcement-bar"
    >
      {/* Scrolling content wrapper */}
      <div className="relative overflow-hidden">
        <div className="flex items-center gap-8 animate-scroll-announcement whitespace-nowrap">
          {/* Repeat content for seamless loop */}
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center gap-8 text-black font-bold">
              {/* UPLOAD YOUR VIDEO - Pixelated style */}
              <span 
                className="text-2xl tracking-wider"
                style={{
                  fontFamily: "'Press Start 2P', monospace",
                  textShadow: '2px 2px 0px rgba(0,0,0,0.3)',
                  WebkitTextStroke: '1px black',
                  paintOrder: 'stroke fill'
                }}
              >
                UPLOAD YOUR VIDEO
              </span>
              
              {/* Stars separator */}
              <span className="text-3xl">⭐⭐</span>
              
              {/* Enable new revenues - Bold Italic */}
              <span 
                className="text-xl font-black italic"
                style={{
                  fontFamily: "'Anton', sans-serif",
                  letterSpacing: '0.05em'
                }}
              >
                Enable new revenues from shoppable video entertainment
              </span>
              
              {/* Stars separator */}
              <span className="text-3xl">⭐⭐</span>
              
              {/* VIDEO OF THE WEEK - Outlined style */}
              <span 
                className="text-2xl font-black"
                style={{
                  fontFamily: "'League Spartan', sans-serif",
                  WebkitTextStroke: '2px black',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase'
                }}
              >
                VIDEO OF THE WEEK - Major Prizes
              </span>
              
              {/* Stars separator */}
              <span className="text-3xl">⭐⭐</span>
              
              {/* Post to REELS - Bold condensed */}
              <span 
                className="text-xl font-black"
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 900,
                  letterSpacing: '-0.02em'
                }}
              >
                Post to REELS and share{' '}
                <span 
                  className="italic"
                  style={{
                    fontFamily: "'Raleway', sans-serif",
                    fontWeight: 800
                  }}
                >
                  @join.materialized
                </span>
                {' '}to Enter!
              </span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-[#eeeae3] opacity-0 group-hover:opacity-30 transition-opacity duration-300 pointer-events-none" />
    </div>
  );
}
