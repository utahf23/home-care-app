# Setup
1. console.firebase.google.com: create a project and add a Web app.
2. Authentication > Sign-in method: enable Email/Password. Settings > Authorised domains: add utahf23.github.io.
3. Firestore Database: create in production mode, paste firestore.rules into Rules, Publish.
4. Paste the web config into FIREBASE_CONFIG at the top of app.js.
5. Admin: sign up in the app, copy your UID from Authentication, then create a document admins/<UID> in Firestore.
