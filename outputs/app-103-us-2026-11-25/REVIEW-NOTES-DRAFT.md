# Ghi chú cho người duyệt Apple (nháp EN, Huy/Claude duyệt trước khi dán vào App Store Connect)

> Dán vào App Review Information → Notes. Chỉ dùng khi file `app-config.json` production đã bật tạm `ads.enabled` và `iap.enabled` cho Mỹ (Q17).

---

Thank you for reviewing Nhẩm Nhanh 1.0.3.

Ads and the "Remove ads" purchase are available only on the United States App Store. They are switched on and off by a server configuration file, and are on during this review.

Ads (Google AdMob interstitial) appear only right before the player's next solo game (Sprint, Brain Burn or Tower Climb), starting from the second time the app is opened and after 5 completed games. The first game after each app launch never shows an ad, and there are no ads in multiplayer, Ranked, Practice or Học Hành. Because of these rules, an ad may not appear in a short review session.

The App Tracking Transparency prompt is shown once, on the Home screen, when the player first becomes eligible for ads (second launch, after 5 completed games). Declining still shows non-personalized ads.

The non-consumable "Remove ads" purchase (product ID `remove_ads`) is always available from the gear button (top right of Home) → ADS → Remove ads, which also has "Restore purchase". A "No ads" shortcut button also appears at the top of the Home screen once ads can appear.

To see everything quickly: open the app, play 5 short games (Tower Climb ends fastest), close the app fully, then open it again.
