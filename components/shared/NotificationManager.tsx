'use client';

import { useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { pushApi, TokenService } from '@/lib/api';

/**
 * Web Push: izin + abonelik sunucuya kaydı.
 * Yalnızca giriş yapılmış (dashboard) layout'ta mount edilir; JWT olmadan API çağrısı yapılmaz.
 */
export function NotificationManager() {
  const toastShownForPermission = useRef(false);
  const toastShownNoPushApi = useRef(false);
  const toastShownNoSw = useRef(false);
  const toastServerSyncOk = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    if (!('serviceWorker' in navigator)) {
      return;
    }
    if (!('PushManager' in window)) {
      if (!toastShownNoPushApi.current) {
        toastShownNoPushApi.current = true;
        toast.warning(
          'Bu ortam Web Push aboneliğini desteklemiyor. Çoğu iPhone’da iOS 16.4+ ve uygulamanın Ana Ekrandan açılması gerekir; Android için Chrome önerilir.',
          { duration: 12_000 },
        );
      }
      return;
    }

    const run = async () => {
      if (Notification.permission === 'granted') {
        await syncPushSubscription();
        return;
      }
      if (Notification.permission === 'default' && !toastShownForPermission.current) {
        toastShownForPermission.current = true;
        toast('Bildirimleri açarak antrenman, beslenme ve ders hatırlatmalarını alabilirsiniz.', {
          action: {
            label: 'Aç',
            onClick: () => requestAndSubscribe(),
          },
        });
      }
    };
    void run();

    const onVisible = () => {
      if (document.visibilityState === 'visible' && Notification.permission === 'granted') {
        void syncPushSubscription();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  async function requestAndSubscribe() {
    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        await syncPushSubscription();
        toast.success('Bildirimler açıldı.');
      } else if (permission === 'denied') {
        toast.info('Bildirimler kapalı. Tarayıcı ayarlarından açabilirsiniz.');
      }
    } catch (e) {
      console.error('Notification permission error', e);
      toast.error('Bildirim izni alınamadı.');
    }
  }

  async function resolveSwRegistration(): Promise<ServiceWorkerRegistration | null> {
    let reg = (await navigator.serviceWorker.getRegistration()) ?? null;
    for (let i = 0; i < 10 && !reg; i++) {
      await new Promise((r) => setTimeout(r, 400));
      reg = (await navigator.serviceWorker.getRegistration()) ?? null;
    }
    if (reg) {
      return reg;
    }
    try {
      return await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<ServiceWorkerRegistration>((_, reject) =>
          setTimeout(() => reject(new Error('service worker ready timeout')), 14_000),
        ),
      ]);
    } catch {
      return null;
    }
  }

  async function syncPushSubscription() {
    if (!TokenService.getAccessToken()) {
      return;
    }
    try {
      const reg = await resolveSwRegistration();
      if (!reg) {
        if (!toastShownNoSw.current) {
          toastShownNoSw.current = true;
          toast.error(
            'PWA servis çalışanı bulunamadı; anlık bildirim kaydı yapılamaz. HTTPS kullandığınızdan emin olun, sayfayı yenileyin veya uygulamayı güncelleyin.',
            { duration: 12_000 },
          );
        }
        console.warn('NotificationManager: ServiceWorkerRegistration yok');
        return;
      }

      const keyRes = await pushApi.getVapidPublicKey();
      const vapidKey = keyRes?.vapid_public_key;
      if (!vapidKey) {
        toast.error('Sunucuda Web Push anahtarı yapılandırılmamış.');
        console.warn('Web Push: vapid_public_key yok');
        return;
      }
      const applicationServerKey = urlBase64ToUint8Array(vapidKey);

      let subscription = await reg.pushManager.getSubscription();
      if (!subscription) {
        try {
          subscription = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey,
          });
        } catch (e) {
          console.error('Push subscribe error', e);
          toast.error('Tarayıcı push aboneliği oluşturulamadı. Başka tarayıcı veya güncel PWA deneyin.');
          return;
        }
      }

      const subJson = subscription.toJSON();
      const p256dh = subJson.keys?.p256dh;
      const authKey = subJson.keys?.auth;
      if (!subJson.endpoint || !p256dh || !authKey) {
        console.error('Push: subscription.toJSON() eksik endpoint/keys', subJson);
        toast.error('Push anahtarları okunamadı.');
        return;
      }
      await pushApi.subscribe({
        endpoint: subJson.endpoint,
        keys: { p256dh, auth: authKey },
      });
      if (!toastServerSyncOk.current) {
        toastServerSyncOk.current = true;
        toast.success('Anlık bildirimler sunucuya kaydedildi.', { duration: 4000 });
      }
    } catch (e) {
      let msg = 'Bildirim sunucuya kaydedilemedi.';
      if (axios.isAxiosError(e) && e.response?.data) {
        const d = e.response.data as { detail?: unknown };
        if (typeof d.detail === 'string') {
          msg = d.detail;
        }
      }
      toast.error(msg);
      console.error('Push sync error', e);
    }
  }

  return null;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const output = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    output[i] = rawData.charCodeAt(i);
  }
  return output;
}
