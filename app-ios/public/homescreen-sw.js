/* Installability only. No CacheStorage, offline copy, request interception,
   skipWaiting, or clients.claim: game loading and update behavior stay network-driven. */
self.addEventListener('install', function () {});
self.addEventListener('activate', function () {});
self.addEventListener('fetch', function () {});
