// 알림용 서비스 워커
// 안드로이드 크롬은 페이지에서 바로 new Notification()을 못 쓰고, 서비스 워커를 거쳐야 알림이 떠요.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

// 알림을 누르면 열려 있는 하냥맵 창으로 가거나 새로 열기
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      if (list.length) return list[0].focus();
      return self.clients.openWindow("./");
    })
  );
});
