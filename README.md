<p align="center">
  <a href="https://sudo-apt-install-brain.dev/"><picture>
    <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="assets/small-still.webp">
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/hero-still.webp">
    <source media="(max-width: 600px)" type="image/avif" srcset="assets/small.avif">
    <source media="(max-width: 600px)" srcset="assets/small-still.webp">
    <source type="image/avif" srcset="assets/hero.avif">
    <img src="assets/hero-still.webp" width="100%" alt="I build the layers apps stand on. Beside the words, a toy phone comes apart into five layers: UI, State, Domain, Protocol and Transport.">
  </picture></a>
</p>

<p align="center">
  <a href="https://sudo-apt-install-brain.dev/"><img src="assets/buttons/portfolio.svg" alt="Play with my portfolio"></a>
  <a href="https://sudo-apt-install-brain.dev/Soumen-Pal-Resume.pdf"><img src="assets/buttons/resume.svg" alt="Résumé"></a>
  <a href="https://www.linkedin.com/in/soumen-pal-a8598b245/"><img src="assets/buttons/linkedin.svg" alt="LinkedIn"></a>
  <a href="https://medium.com/@soumenpal3241"><img src="assets/buttons/medium.svg" alt="Medium"></a>
  <a href="mailto:soumenpal3241@gmail.com"><img src="assets/buttons/email.svg" alt="Email"></a>
</p>

# Hi, I'm Soumen

I'm a mobile engineer at [Zynetic](https://zynetic.co) in Delhi NCR, and I keep ending up under the UI: the SDK every screen calls, the code other developers build on. Most days that means Kotlin Multiplatform, Compose Multiplatform and cars that need charging.

Every toy on this page was filmed on [my portfolio](https://sudo-apt-install-brain.dev/). It's Compose Multiplatform compiled to Kotlin/Wasm, with three.js for the toys. Over there you can press the buttons yourself.

## Just in

I built a push notification SDK, so of course my README gets notifications. A fresh batch lands every morning. Tap one.

<!-- live:start (scripts/live.mjs writes what is between these marks) -->
<p align="center"><a
  href="https://github.com/SOUMEN-PAL/Potfolio/commit/d47cf81a8d927f88a20f1954b88d0b3c050db3cc"><img src="assets/live/1.svg" alt="Pushed to Potfolio, 2 Jan: Turn the lights off: a dark mode, and Pip who eats the daylight"></a><a
  href="https://github.com/network-international/payment-sdk-ios/pull/110"><img src="assets/live/2.svg" alt="PR open at network-international, Oct 2026: Add Swift Package Manager support (#110)"></a><a
  href="https://medium.com/@soumenpal3241/why-you-must-use-a-singleton-preference-datastore-in-kotlin-multiplatform-especially-on-ios-aea23f2a0886"><img src="assets/live/3.svg" alt="New on Medium, Nov 2025: Why You MUST Use a Singleton Preference DataStore in Kotlin Multiplatform (Especially on iOS)"></a><a
  href="https://github.com/SOUMEN-PAL/BookAMovie/commit/308ad22015bd91dbc18556fb81f894d7370b8e97"><img src="assets/live/4.svg" alt="Pushed to BookAMovie, Aug 2026: Add admin user and session list endpoints"></a></p>
<!-- live:end -->

## Pull the phone apart

Those five layers up there are the Bluetooth stack I built to talk to EV chargers. Open them one at a time, from the screen down to the radio.

<details name="layers">
<summary><b>UI</b> · Compose screens and sheets</summary>
<br>
<img src="assets/layers/ui.webp" align="right" width="46%" alt="The phone's screen floats above its other four layers">

Chooses icons, words and units. That's all it's allowed to do.

It never sees a raw Bluetooth frame. Protocol types stay behind a mapping layer, so a value the app doesn't recognise is never written back to the charger.

<br clear="both">
</details>

<details name="layers">
<summary><b>State</b> · ViewModels</summary>
<br>
<img src="assets/layers/state.webp" align="right" width="46%" alt="The State layer, a lilac tray of knobs, sliders and switches">

One per screen, and one per settings sheet.

A charger only counts as live while it is both verified and connected, so a dropped link never leaves a stale session behind.

<br clear="both">
</details>

<details name="layers">
<summary><b>Domain</b> · Repositories</summary>
<br>
<img src="assets/layers/domain.webp" align="right" width="46%" alt="The Domain layer, a yellow tray of green ticks and one red cross">

Exceptions become <code>Result</code> values here. Mostly ticks. One cross, because this is Bluetooth.

<br clear="both">
</details>

<details name="layers">
<summary><b>Protocol</b> · One function per command</summary>
<br>
<img src="assets/layers/protocol.webp" align="right" width="46%" alt="The Protocol layer, a blue circuit board with black chips">

Owns the session. Frames in, typed replies out, one command in flight.

That last part is on purpose: the charger's protocol has no request IDs, and an error reply doesn't say which command failed. A mutex and a single reply slot are the only correct way to match them up.

<br clear="both">
</details>

<details name="layers">
<summary><b>Transport</b> · BluetoothGatt on Android, CoreBluetooth on iOS</summary>
<br>
<img src="assets/layers/transport.webp" align="right" width="46%" alt="The Transport layer, a pale blue tray with a copper antenna coil and a red battery">

Two radios behind one <code>expect</code>/<code>actual</code>, and one link for the whole app.

On iOS the callbacks run on their own serial queue. The main queue had been acting as a hidden lock, and moving off it removed a data race, a deadlock and the stutter during long reads.

<br clear="both">
</details>

## What I've been building

<p align="center"><a
  href="https://sudo-apt-install-brain.dev/#pair"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/pair-still.webp"><source type="image/avif" srcset="assets/pair.avif"><img src="assets/pair-still.webp" width="49.41%" alt="A toy phone pairs with a toy EV charger over Bluetooth. They say hello, swap a key, and the charger smiles."></picture></a><a
  href="https://sudo-apt-install-brain.dev/#apps"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/apps-still.webp"><source type="image/avif" srcset="assets/apps.avif"><img src="assets/apps-still.webp" width="50.57%" alt="A turntable of three apps: EV Charging, Operations and Z1. The toy car honks and the cat leaves its bonnet."></picture></a></p>

**Talking to chargers.** Scan, connect, prepare, handshake, verify, ready. The logic is written once in Kotlin and the radios stay native. I designed and built it from scratch as an intern, and it's still the part I'm proudest of.

**Apps I've shipped.** Zynetic's EV charging app ([Google Play](https://play.google.com/store/apps/details?id=org.zynetic.zyneticae), [App Store](https://apps.apple.com/app/id6756704895)) finds you a charger, starts it with a scan and follows the session live. The [Operations App](https://play.google.com/store/apps/details?id=org.zynetic.engineerapp) is for the engineers in the field. Z1, which sets a charger up from your phone, is still in development, hence the box.

<p align="center"><a
  href="https://sudo-apt-install-brain.dev/#beacon"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/beacon-still.webp"><source type="image/avif" srcset="assets/beacon.avif"><img src="assets/beacon-still.webp" width="59.78%" alt="A toy lighthouse sends 'Your car is charged' to an Android phone in a life ring, an iPhone in a boat and a browser on a raft. A seagull gets in the way."></picture></a><a
  href="https://sudo-apt-install-brain.dev/#modules"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/modules-still.webp"><source type="image/avif" srcset="assets/modules.avif"><img src="assets/modules-still.webp" width="40.2%" alt="A tower of the app's modules refuses a cable from wallet to bookings, then tilts when its bottom layer is pulled out."></picture></a></p>

**Beacon.** One morning our ANR rate went from 0.1% to 40%. A third-party push SDK was blocking its own threads, and the real fix was on someone else's release schedule. So we built our own: push, live notifications and in-app messages for Android, iOS and the web, in Kotlin Multiplatform.

**Eight layers the build enforces.** No feature may depend on another. Plug wallet into bookings and a Gradle check says no. Pull out the bottom layer and you find out what was standing on it.

<p align="center"><a
  href="https://sudo-apt-install-brain.dev/#story"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/climb-still.webp"><source type="image/avif" srcset="assets/climb.avif"><img src="assets/climb-still.webp" width="39.04%" alt="Pip, a small orange ball, climbs a staircase from 2022 to 2026, past a C++ cube, an Android robot, a merged pull request and a staff badge."></picture></a><a
  href="https://sudo-apt-install-brain.dev/#frames"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/frames-still.webp"><source type="image/avif" srcset="assets/frames.avif"><img src="assets/frames-still.webp" width="60.94%" alt="A conveyor belt of animation frames. Before: tall red blocks, a blank wait and a snail. After: small even blocks, all under the 8.3 ms bar."></picture></a></p>

**2022 to now, one flight a year.** C++ at LPU, a first app, a first merged pull request, an internship at Zynetic, then software engineer.

**Performance before pixels.** I took a designer's Lottie file apart and drew it in Compose instead: 3 MB became 1.1 MB, with 0 janky frames at 120 Hz on a budget Android phone. The snail is the before.

## Side projects

<p align="center">
  <a href="https://sudo-apt-install-brain.dev/#shelf"><picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/shelf-still.webp">
    <source type="image/avif" srcset="assets/shelf.avif">
    <img src="assets/shelf-still.webp" width="100%" alt="Toy phones ride past on a curved counter, each with a side project on its screen: Veggito, STOCK UP, ApyLock and more.">
  </picture></a>
</p>

- [**ApyLock**](https://github.com/SOUMEN-PAL/ApyLock) locks the apps that pull you away. My most-starred repo, and a hard lesson in Android's accessibility service.
- [**BookAMovie**](https://github.com/SOUMEN-PAL/BookAMovie) is a movie-ticket backend in Spring Boot, built as a modular monolith.
- [**Habito**](https://github.com/SOUMEN-PAL/Habito) schedules goals, reports screen time and blocks distractions. Still being built.
- [**QUOTIFY**](https://github.com/SOUMEN-PAL/QUOTIFY) has quotes that still load offline, and [**STOCK UP**](https://github.com/SOUMEN-PAL/STOCKUP) finds stocks by symbol across exchanges.
- [**JEETrigo11**](https://soumen-pal.github.io/JEETrigo11/) is a trigonometry cheat sheet with graphs you can play with.
- [**ETFlux**](https://github.com/SOUMEN-PAL/ETFlux) is a multi-module Android app with its architecture written down.

## Writing it down

<p><a href="https://sudo-apt-install-brain.dev/#notes"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/notes-still.webp"><source type="image/avif" srcset="assets/notes.avif"><img src="assets/notes-still.webp" align="right" width="38%" alt="A blue toy typewriter types the title of one of my articles."></picture></a></p>

- [Why you must use a singleton Preference DataStore in KMP](https://medium.com/@soumenpal3241/why-you-must-use-a-singleton-preference-datastore-in-kotlin-multiplatform-especially-on-ios-aea23f2a0886)
- [An adaptive, fully animated bottom bar in Compose](https://medium.com/@soumenpal3241/building-a-smart-adaptive-fully-animated-bottom-bar-for-onboarding-in-jetpack-compose-2e34bf8407c3)
- [Native iOS SDKs in KMP: a cinterop walkthrough with Stripe](https://medium.com/@soumenpal3241/using-native-ios-sdks-in-kotlin-compose-multiplatform-a-cinterop-walkthrough-with-stripe-a7bb5f23d53c)

And when an SDK I depend on falls behind, I send what I can upstream:

- [Kiwix for Android](https://github.com/kiwix/kiwix-android/pull/4217): moved the Help screen to Compose. Merged, on the second try.
- [Network International's iOS SDK](https://github.com/network-international/payment-sdk-ios/pull/110): Swift Package Manager support, and [a fix for a crash on Xcode 27](https://github.com/network-international/payment-sdk-ios/pull/108).

<br clear="both">

## What I type with

<p align="center">
  <picture>
    <source media="(max-width: 600px)" srcset="assets/keys-phone.svg">
    <img src="assets/keys.svg" width="100%" alt="A toy keyboard whose keys say Kotlin, Compose Multiplatform, Android, iOS, Swift, Java, Spring Boot, Firebase, Bluetooth LE, Postgres, TypeScript, React, Node.js, MongoDB, Gradle, Docker, Git, Linux, Figma, C++ and Python.">
  </picture>
</p>

## Did you find Pip?

Pip is the small orange ball. He is hiding in the moving pictures on this page.

<details>
<summary><b>I give up. Where is he?</b></summary>
<br>

- **The charger:** behind it, top right, watching the two of them pair.
- **The turntable:** wait for Z1. He took the last seat.
- **The lighthouse:** in the window. Every lighthouse has a keeper.
- **The tower:** in a drawer. You only see him when it tips.
- **The conveyor belt:** underneath, near the noise.
- **The typewriter:** in front of it, reading what I wrote.
- **The toy box, just below:** somewhere in the pile.

There are ten of him on [the real page](https://sudo-apt-install-brain.dev/). Find them all and he'll say you'd be good at code review.

</details>

## Building something that needs the layers underneath to hold?

I'd like to hear about it: **[soumenpal3241@gmail.com](mailto:soumenpal3241@gmail.com)**

<p align="center">
  <a href="https://sudo-apt-install-brain.dev/#contact"><picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/contact-still.webp">
    <source type="image/avif" srcset="assets/contact.avif">
    <img src="assets/contact-still.webp" width="100%" alt="A toy box of parts left over from the portfolio gets a good shake.">
  </picture></a>
</p>

<p align="center">
  <sub>Parts left over. Probably fine.</sub><br>
  <sub>Also on <a href="https://dev.to/soumenpal">dev.to</a> · <a href="https://www.leetcode.com/soumenpal3241">LeetCode</a> · <a href="https://codeforces.com/profile/sidbo_t">Codeforces</a> · <a href="https://www.geeksforgeeks.org/profile/soumenpal2341">GeeksforGeeks</a> · <a href="https://instagram.com/sidbo_t">Instagram</a></sub>
</p>
