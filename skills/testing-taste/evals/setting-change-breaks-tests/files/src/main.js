import { createApp } from './app.js';
import { defaults } from './config.js';

const port = Number(process.env.PORT ?? defaults.port);
createApp({ bureauUrl: process.env.BUREAU_URL }).listen(port, () => console.log(`listening on ${port}`));
