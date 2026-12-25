import { initMonitoring } from './monitoring.js';
import { createRoot } from 'react-dom/client';
import { io } from 'socket.io-client';
import init from './init.jsx';

const start = async () => {
  const errorHandlers = await initMonitoring().catch((error) => console.error(error));
  const socket = io();
  const app = await init(socket);
  createRoot(document.getElementById('root'), errorHandlers).render(app);
};

start();
