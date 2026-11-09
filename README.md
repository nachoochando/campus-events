# Campus Events

Campus Events is a web app where students can browse university events, sign up for them and organise their own.

## How to run

### Server (Node.js + Express)
```
cd server
npm install
npm run dev
```
The API runs on http://localhost:3000 (for example http://localhost:3000/api/events).
`server/requests.http` contains example requests for every endpoint (VS Code REST Client extension).

### Client (Angular)
```
cd client
npm install
ng serve
```
The app runs on http://localhost:4200