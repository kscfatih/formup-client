'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);

      // Don't show if user dismissed before
      const dismissed = localStorage.getItem('pwa-install-dismissed');
      if (!dismissed) {
        // Show prompt after 3 seconds
        setTimeout(() => setShowPrompt(true), 3000);
      }
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const isIos = () => {
    const userAgent = window.navigator.userAgent.toLowerCase();
    return /iphone|ipad|ipod/.test(userAgent);
  };

  const isInStandaloneMode = () => {
    return ('standalone' in window.navigator) && (window.navigator as any).standalone;
  };

  useEffect(() => {
    if (isIos() && !isInStandaloneMode()) {
      // Check if dismissed
      const dismissed = localStorage.getItem('pwa-ios-install-dismissed');
      if (!dismissed) {
        setShowPrompt(true);
        // For iOS we don't have deferredPrompt, so we set a flag or just use showPrompt
      }
    }
  }, []);

  const handleIosDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-ios-install-dismissed', 'true');
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      console.log('PWA installed');
    }

    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-install-dismissed', 'true');
  };

  if (!showPrompt) return null; // Logic changed to allow showPrompt without deferredPrompt for iOS

  const isIosDevice = isIos();

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-96 z-50"
      >
        <Card className="border-primary/50 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-primary/20">
                  <Download className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{isIosDevice ? 'iOS\'a Yükle' : 'Uygulamayı Yükle'}</h3>
                  <p className="text-sm text-muted-foreground">
                    {isIosDevice ? 'Paylaş butonuna tıkla ve "Ana Ekrana Ekle"yi seç.' : 'Ana ekranına ekle, daha hızlı erişim'}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={isIosDevice ? handleIosDismiss : handleDismiss}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {!isIosDevice && (
              <div className="flex space-x-2">
                <Button
                  onClick={handleInstall}
                  className="flex-1 bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
                >
                  Yükle
                </Button>
                <Button variant="outline" onClick={handleDismiss} className="flex-1">
                  Sonra
                </Button>
              </div>
            )}

            {isIosDevice && (
              <div className="text-xs text-muted-foreground mt-2 bg-muted p-2 rounded">
                Safari tarayıcısında alt taraftaki <span className="font-bold">Paylaş</span> ikonuna tıklayın ve açılan menüden <span className="font-bold">Ana Ekrana Ekle</span> seçeneğini seçin.
              </div>
            )}

          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}


