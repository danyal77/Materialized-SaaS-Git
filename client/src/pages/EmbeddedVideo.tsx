import { useEffect, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import VideoPlayer from "@/components/VideoPlayer";
import type { Video, VideoProduct } from "@shared/schema";

interface EmbeddedTrackingContext {
  trackingToken: string | null;
  affiliateId: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmTerm: string | null;
  utmContent: string | null;
  embedDomain: string | null;
  isEmbedded: boolean;
  showBranding: boolean;
  showControls: boolean;
  autoplay: boolean;
}

function useEmbeddedContext(): EmbeddedTrackingContext {
  const [location] = useLocation();
  
  return useMemo(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const isEmbedded = window.self !== window.top; // Detect iframe embedding
    const embedDomain = isEmbedded ? document.referrer : null;
    
    return {
      trackingToken: urlParams.get('tracking_token'),
      affiliateId: urlParams.get('affiliate'),
      utmSource: urlParams.get('utm_source'),
      utmMedium: urlParams.get('utm_medium'),
      utmCampaign: urlParams.get('utm_campaign'),
      utmTerm: urlParams.get('utm_term'),
      utmContent: urlParams.get('utm_content'),
      embedDomain,
      isEmbedded,
      showBranding: urlParams.get('branding') !== 'false',
      showControls: urlParams.get('controls') !== 'false',
      autoplay: urlParams.get('autoplay') === 'true'
    };
  }, [location]);
}

interface EmbeddedVideoProps {
  params: { videoId: string };
}

export default function EmbeddedVideo({ params }: EmbeddedVideoProps) {
  const { videoId } = params;
  const trackingContext = useEmbeddedContext();
  const [analyticsInitialized, setAnalyticsInitialized] = useState(false);

  // Fetch video data using public embedded endpoint with tracking token
  const { data: video, isLoading: videoLoading } = useQuery<Video>({
    queryKey: ['/api/embedded/videos', videoId],
    enabled: !!videoId && !!trackingContext.trackingToken,
    queryFn: async () => {
      if (!trackingContext.trackingToken) {
        throw new Error('No tracking token available');
      }
      const response = await fetch(`/api/embedded/videos/${videoId}`, {
        headers: {
          'X-Tracking-Token': trackingContext.trackingToken
        }
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch video: ${response.statusText}`);
      }
      return response.json();
    }
  });

  // Fetch video products using public embedded endpoint with tracking token
  const { data: videoProducts = [] } = useQuery<VideoProduct[]>({
    queryKey: ['/api/embedded/videos', videoId, 'products'],
    enabled: !!videoId && !!trackingContext.trackingToken,
    queryFn: async () => {
      if (!trackingContext.trackingToken) {
        throw new Error('No tracking token available');
      }
      const response = await fetch(`/api/embedded/videos/${videoId}/products`, {
        headers: {
          'X-Tracking-Token': trackingContext.trackingToken
        }
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch video products: ${response.statusText}`);
      }
      return response.json();
    }
  });

  // Initialize embedded video analytics
  useEffect(() => {
    if (!video || !trackingContext.trackingToken || analyticsInitialized) return;

    const initializeAnalytics = async () => {
      try {
        // Track embedded video load event
        await fetch('/api/analytics/embedded', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'X-Tracking-Token': trackingContext.trackingToken || ''
            // Removed X-Embed-Domain and X-Referrer - server now uses Referer header directly
          },
          body: JSON.stringify({
            eventType: 'embedded_video_load',
            videoId: video.id,
            metadata: {
              embedDomain: trackingContext.embedDomain,
              userAgent: navigator.userAgent,
              referrer: document.referrer,
              trackingContext,
              timestamp: Date.now()
            }
          })
        });

        setAnalyticsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize embedded analytics:', error);
      }
    };

    initializeAnalytics();
  }, [video, trackingContext.trackingToken, trackingContext.embedDomain, analyticsInitialized]);

  // Enhanced product click handler with affiliate attribution
  const handleProductClick = async (productId: string) => {
    if (!trackingContext.trackingToken || !video) return;

    try {
      // Track product click with affiliate attribution
      await fetch('/api/analytics/embedded', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-Tracking-Token': trackingContext.trackingToken
          // Removed X-Embed-Domain and X-Referrer - server now uses Referer header directly
        },
        body: JSON.stringify({
          eventType: 'embedded_product_click',
          videoId: video.id,
          productId,
          metadata: {
            affiliateId: trackingContext.affiliateId,
            utmParams: {
              source: trackingContext.utmSource,
              medium: trackingContext.utmMedium,
              campaign: trackingContext.utmCampaign,
              term: trackingContext.utmTerm,
              content: trackingContext.utmContent
            },
            embedDomain: trackingContext.embedDomain,
            timestamp: Date.now(),
            userAgent: navigator.userAgent,
            referrer: document.referrer
          }
        })
      });

      // Generate affiliate product URL with proper attribution
      const response = await fetch('/api/affiliate/product-url', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-Tracking-Token': trackingContext.trackingToken
        },
        body: JSON.stringify({
          productId,
          videoId: video.id,
          trackingToken: trackingContext.trackingToken,
          utmParams: {
            source: trackingContext.utmSource,
            medium: trackingContext.utmMedium,
            campaign: trackingContext.utmCampaign,
            term: trackingContext.utmTerm,
            content: trackingContext.utmContent
          }
        })
      });

      if (response.ok) {
        const { affiliateUrl } = await response.json();
        if (affiliateUrl) {
          // Open affiliate URL in new tab/window
          window.open(affiliateUrl, '_blank', 'noopener,noreferrer');
        }
      }
    } catch (error) {
      console.error('Failed to handle product click:', error);
      
      // Fallback: Try to open product page directly
      const product = videoProducts.find(vp => vp.productId === productId);
      if (product) {
        // Fetch product data and open affiliate URL if available
        try {
          const productResponse = await fetch(`/api/products/${productId}`);
          if (productResponse.ok) {
            const productData = await productResponse.json();
            if (productData.affiliateUrl) {
              window.open(productData.affiliateUrl, '_blank', 'noopener,noreferrer');
            }
          }
        } catch (fallbackError) {
          console.error('Fallback product click failed:', fallbackError);
        }
      }
    }
  };

  // Loading state
  if (videoLoading || !video) {
    return (
      <div 
        className="w-full h-full bg-black flex items-center justify-center aspect-video"
        data-testid="embedded-video-loading"
      >
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-sm opacity-75">Loading video...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="w-full h-full bg-black overflow-hidden"
      data-testid="embedded-video-container"
      data-video-id={videoId}
      data-tracking-token={trackingContext.trackingToken || ''}
      data-affiliate-id={trackingContext.affiliateId || ''}
      data-embed-domain={trackingContext.embedDomain || ''}
    >
      <VideoPlayer
        video={video}
        videoProducts={videoProducts}
        onProductClick={handleProductClick}
        showBranding={trackingContext.showBranding}
        showDynamicCarousel={true}
        showFinalGrid={true}
        enableSceneRetraction={true}
        className="w-full h-full rounded-none" // Remove rounded corners for full embed
        // Pass embedded context to video player
        embeddedContext={trackingContext}
      />

      {/* Embedded video analytics tracking script */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            // Embedded video interaction tracking
            window.MaterializedEmbed = {
              trackingToken: '${trackingContext.trackingToken || ''}',
              videoId: '${videoId}',
              affiliateId: '${trackingContext.affiliateId || ''}',
              embedDomain: '${trackingContext.embedDomain || ''}',
              
              // Track custom events
              trackEvent: function(eventType, metadata = {}) {
                if (!this.trackingToken) return;
                
                fetch('/api/analytics/embedded', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'X-Tracking-Token': this.trackingToken,
                    'X-Embed-Domain': this.embedDomain,
                    'X-Referrer': document.referrer || ''
                  },
                  body: JSON.stringify({
                    eventType: eventType,
                    videoId: this.videoId,
                    metadata: {
                      ...metadata,
                      timestamp: Date.now(),
                      userAgent: navigator.userAgent,
                      referrer: document.referrer,
                      embedDomain: this.embedDomain
                    }
                  })
                }).catch(err => console.warn('Analytics tracking failed:', err));
              }
            };
            
            // Track video visibility and engagement
            if (window.IntersectionObserver) {
              const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                  if (entry.isIntersecting) {
                    window.MaterializedEmbed?.trackEvent('embedded_video_visible', {
                      visibilityRatio: entry.intersectionRatio
                    });
                  }
                });
              }, { threshold: [0.1, 0.5, 0.9] });
              
              observer.observe(document.querySelector('[data-testid="embedded-video-container"]'));
            }
          `
        }}
      />
    </div>
  );
}