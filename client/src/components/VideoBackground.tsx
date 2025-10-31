interface VideoBackgroundProps {
  videoSrc?: string;
  fallbackImage: string;
  overlay?: boolean;
  overlayOpacity?: number;
}

export function VideoBackground({ 
  videoSrc, 
  fallbackImage, 
  overlay = true, 
  overlayOpacity = 0.3 
}: VideoBackgroundProps) {
  return (
    <div className="fixed inset-0 w-full h-full -z-10">
      {videoSrc ? (
        <>
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              objectFit: 'cover',
              objectPosition: 'center',
            }}
          >
            <source src={videoSrc} type="video/mp4" />
            <img 
              src={fallbackImage} 
              alt="Background" 
              className="absolute inset-0 w-full h-full object-cover"
            />
          </video>
          {overlay && (
            <div 
              className="absolute inset-0 bg-black"
              style={{ opacity: overlayOpacity }}
            />
          )}
        </>
      ) : (
        <>
          <div
            className="absolute inset-0 w-full h-full"
            style={{
              backgroundImage: `url(${fallbackImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              backgroundAttachment: 'fixed',
            }}
          />
          {overlay && (
            <div 
              className="absolute inset-0 bg-black"
              style={{ opacity: overlayOpacity }}
            />
          )}
        </>
      )}
    </div>
  );
}
