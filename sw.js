// Firebase Cloud Messaging para mensajes push en segundo plano.
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js');
firebase.initializeApp({
  apiKey: 'AIzaSyDBIcmus982HV_p7eCr4isz8Pv-MTTOCTg',
  authDomain: 'home-b3c4c.firebaseapp.com',
  projectId: 'home-b3c4c',
  storageBucket: 'home-b3c4c.firebasestorage.app',
  messagingSenderId: '615290104870',
  appId: '1:615290104870:web:fc163a907ec45d6f580ae7'
});
const fcm = firebase.messaging();
fcm.onBackgroundMessage(payload => {
  // Para evitar duplicados, enviar mensajes de DATOS desde el servidor.
  if (payload.notification) return;
  const title = payload.data?.title || 'HOME';
  const body = payload.data?.body || 'Tienes una tarea pendiente';
  self.registration.showNotification(title, {
    body, icon: './icon-192.png', tag: payload.data?.tag || 'home-recordatorio',
    renotify: false, requireInteraction: true,
    data: { url: payload.data?.url || './' }
  });
});

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Recibir mensajes desde la app para mostrar o cerrar la notificación en la barra
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SHOW_TASK') {
    const { title, body } = event.data;
    self.registration.showNotification(title || 'CasaSync · Tarea pendiente', {
      body: body || 'Tienes una tarea esperando',
      tag: 'casasync-pendiente', // Reemplaza siempre la misma notificación
      renotify: true,
      requireInteraction: true,  // Mantiene la notificación activa hasta interactuar
      icon: 'https://cdn-icons-png.flaticon.com/512/619/619153.png',
      actions: [
        { action: 'done', title: '✓ Hecho' },
        { action: 'open', title: 'Abrir app' }
      ]
    });
  }

  if (event.data.type === 'CLOSE_TASK') {
    self.registration.getNotifications({ tag: 'casasync-pendiente' }).then((notifications) => {
      notifications.forEach((n) => n.close());
    });
  }
});

// Qué ocurre al tocar la notificación o el botón "✓ Hecho" desde la barra del móvil
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'done') {
    event.waitUntil(
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
        clients.forEach((client) => client.postMessage({ type: 'MARK_DONE_FROM_NOTIFICATION' }));
      })
    );
    return;
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      if (clients.length > 0) {
        return clients[0].focus();
      }
      return self.clients.openWindow(event.notification.data?.url || './');
    })
  );
});
