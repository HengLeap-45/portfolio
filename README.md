# Tha Leapheng Portfolio

## Run locally

Prerequisites: Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

The site runs at `http://localhost:3000`.

## Firebase setup

The Firebase web app settings are in `firebase-applet-config.json`. These are browser-side Firebase settings, not server secrets. Before using accounts:

1. In Firebase Console, open **Authentication → Sign-in method** and enable **Google**.
2. Open **Authentication → Settings → Authorized domains** and add `localhost` for local development.
3. After deploying, add the Firebase Hosting domain (for example, `your-project.web.app`) and any custom domain to **Authorized domains**.
4. Ensure the configured Firestore database exists and deploy the checked-in rules with `npm run deploy:rules`.
5. In Google Cloud Console, make sure the OAuth consent screen is configured for the intended audience. Add the deployed hostname to authorized JavaScript origins if the console requests it.

If sign-in is rejected, the dialog reports common Firebase setup errors. The owner/admin role is also enforced by Firestore rules; a successful Google login alone does not grant administrator access.

## Deploy to Firebase Hosting

Install dependencies, then authenticate with the Firebase account that owns project `direct-theorem-xdrm3`:

```sh
npx firebase-tools login
npm run deploy
```

`npm run deploy` builds the Vite app into `dist/` and deploys only Hosting. To deploy the Firestore rules separately:

```sh
npm run deploy:rules
```

Firebase Hosting configuration is in `firebase.json`; `.firebaserc` selects the configured Firebase project. Review both before deploying if you intend to use a different project.

## Deploy to Vercel

Import this project folder in Vercel, or sign in with the Vercel CLI and deploy:

```sh
npx vercel login
npm run deploy:vercel
```

`vercel.json` configures the Vite production output and SPA fallback. After the first deployment, add the assigned `*.vercel.app` hostname under Firebase Console → Authentication → Settings → Authorized domains. Add your custom domain there as well if you configure one.

## Build checks

```sh
npm run lint
npm run build
```
