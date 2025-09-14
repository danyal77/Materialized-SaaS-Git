import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import SubscriptionPopup from '@/components/SubscriptionPopup';

interface SubscriptionPopupContextType {
  isOpen: boolean;
  showPopup: () => void;
  hidePopup: () => void;
}

const SubscriptionPopupContext = createContext<SubscriptionPopupContextType | undefined>(undefined);

export const useSubscriptionPopup = () => {
  const context = useContext(SubscriptionPopupContext);
  if (!context) {
    throw new Error('useSubscriptionPopup must be used within a SubscriptionPopupProvider');
  }
  return context;
};

interface SubscriptionPopupProviderProps {
  children: React.ReactNode;
}

export const SubscriptionPopupProvider = ({ children }: SubscriptionPopupProviderProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrollTriggerCount, setScrollTriggerCount] = useState(0);
  const [hasShownPopup, setHasShownPopup] = useState(false);

  const showPopup = useCallback(() => {
    setIsOpen(true);
  }, []);

  const hidePopup = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Scroll trigger logic
  useEffect(() => {
    let scrollTimeout: NodeJS.Timeout;
    
    const handleScroll = () => {
      // Clear previous timeout
      clearTimeout(scrollTimeout);
      
      // Set a new timeout to detect when scrolling stops
      scrollTimeout = setTimeout(() => {
        setScrollTriggerCount(prev => {
          const newCount = prev + 1;
          
          // Show popup after 3 scroll stops, but only once per session
          if (newCount >= 3 && !hasShownPopup && !isOpen) {
            setHasShownPopup(true);
            setIsOpen(true);
          }
          
          return newCount;
        });
      }, 1000); // 1 second after scroll stops
    };

    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, [hasShownPopup, isOpen]);

  // Show popup after 30 seconds on page if user hasn't interacted
  useEffect(() => {
    if (hasShownPopup) return;

    const timer = setTimeout(() => {
      if (!isOpen && !hasShownPopup) {
        setHasShownPopup(true);
        setIsOpen(true);
      }
    }, 30000); // 30 seconds

    return () => clearTimeout(timer);
  }, [hasShownPopup, isOpen]);

  const value: SubscriptionPopupContextType = {
    isOpen,
    showPopup,
    hidePopup,
  };

  return (
    <SubscriptionPopupContext.Provider value={value}>
      {children}
      <SubscriptionPopup isOpen={isOpen} onClose={hidePopup} />
    </SubscriptionPopupContext.Provider>
  );
};