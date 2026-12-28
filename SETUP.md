# Christmas Skate Lagos: hosting on Vercel

Firebase is already set up (project "New Year Game"): database, rules, Google sign-in, web app.

## Deploy (computer with Node.js 20 or newer)
    npm install -g vercel
    cd public
    vercel login
    vercel --prod

## After the first deploy
Firebase console > Authentication > Settings > Authorized domains > add your Vercel domain
(for example your-game.vercel.app, without https://). Google sign-in fails until you do.

## Check before sharing
1. Open your site, tap "My inbox", sign in, copy your link.
2. Send yourself a letter from another phone. Your inbox should show "1 letter waiting".
3. Firestore Database > Rules > Rules Playground: simulate a "get" on
   /inboxes/YOUR_ID/letters/test, signed in with YOUR_ID (the part after #to- in your link).
   It must be DENIED before 1 January.
