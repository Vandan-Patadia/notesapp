# Notesapp

React + Vite notes app on the new AWS Amplify (Postgres, email sign-in).

## Set up
Needs Node 22.12+, a current AWS CLI v2 signed in to your account, and Docker (for local runs).

1. Delete the old `amplify/` folder, `src/App.css`, `src/assets/` and `public/vite.svg`, then copy these files in.
2. `npm install`
3. `aws amplifygen3 local init --type fullstack` (keep the provided `amplify.jsonc`)
4. `aws amplifygen3 local migration create --description "create notes"`
   then paste `db/create_notes.sql` into the new file in `migrations/`.
5. `aws amplifygen3 local run`
6. When it works locally: `aws amplifygen3 deploy`, then `aws amplifygen3 deploy --env production`.

Commit `package-lock.json`, `amplify.jsonc` and `migrations/`.
