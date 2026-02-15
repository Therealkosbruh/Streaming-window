# About
The project is a remote browser streaming service (similar to a remote virtual desktop) for blocked resources (RU).

##Stack
The frontend is built on Next.
Backend Express: I use Puppeteer Streaming to transfer the stream and connect to the frontend via webSocket.

## Issues
Current issues with the backend part, unsuccessful choice of library for creating a virtual browser. At the moment, we are using Puppeteer Streaming, its advantage is that we can interact with the created browser version through our internal component with minimal delay, but the problem is that at the moment there is no adaptation for mobile devices (when using our service), and the key disadvantage is that we cannot broadcast sound in our window. This pet project needs to be rewritten from scratch. At the moment, the whole point is that we can control the virtual application. 

## Usage
### Dev
### front:
Dependencies

`npm install`

Launch:

`npm run dev`
### back:
Dependencies

`npm install`

Launch:

`npm run start: dev`
