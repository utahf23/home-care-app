# Turning on Firebase
1. console.firebase.google.com: create a project and add a Web app.
2. Authentication > Sign-in method: enable Email/Password. Settings > Authorised domains: add utahf23.github.io.
3. Firestore Database: create it in production mode, open Rules, paste `firestore.rules`, Publish.
4. Put the web app config into FIREBASE_CONFIG in `backend.js`.

Not built yet: online payment, provider and admin dashboards, reviews, notifications, saved profiles/addresses online, account deletion, maps, support tickets, legal pages, PWA.
Limits: one booking per category per hour; cancelling deletes the booking; provider weekdays are checked only in the browser.
