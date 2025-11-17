import { useState, useEffect } from "react";
import { X } from "lucide-react";

const messages = [
  "🔥 Oferta Limitada: 40% OFF nos planos Amil!",
  "⏰ Últimas Vagas com 40% de Desconto!",
  "💙 Garanta seu plano com 40% OFF hoje!"
];

const FloatingBanner = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentMessage, setCurrentMessage] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);

    // Show banner after 5 seconds
    const showTimer = setTimeout(() => {
      if (window.innerWidth < 768) {
        setIsVisible(true);
      }
    }, 5000);

    return () => {
      clearTimeout(showTimer);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    // Rotate messages every 4 seconds
    const interval = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % messages.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible || !isMobile) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 animate-fade-in">
      <div className="bg-gradient-to-r from-primary to-primary/90 text-white px-4 py-3 rounded-lg shadow-lg flex items-center justify-between gap-3">
        <p className="text-sm font-semibold flex-1 text-center animate-fade-in">
          {messages[currentMessage]}
        </p>
        <button
          onClick={() => setIsVisible(false)}
          className="shrink-0 p-1 hover:bg-white/20 rounded transition-colors"
          aria-label="Fechar banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default FloatingBanner;
