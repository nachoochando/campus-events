# Campus Events

Campus Events is a web app where students can browse university events, sign up for them and organise their own.

## How to run
Start the server first and then the client, in two terminals. The client loads the events from the API.
### Server (Express API)
```
cd server
npm install
npm run dev
```
The API runs on http://localhost:3000 (for example http://localhost:3000/api/events).
`server/requests.http` has example requests for the REST Client extension.

### Client (Angular)
```
cd client
npm install
ng serve
```
The app runs on http://localhost:4200

## Labs
- Lab 1: Node.js hello server and a new Angular app
- Lab 2: REST API for events with Express (CRUD, statistics, validation, sorting, logger)
- Lab 3: Angular components and signals (event list with search, upcoming/past sections, favourites, sorting and a summary)
- Lab 4: Angular talks to the API (HttpClient, CORS, router with a details page and a 404 page, search on the server, statistics, debounced search)
- Lab 5: Reactive forms to create, edit, duplicate and delete events (custom future-date validator, unsaved-changes guard, description counter)
