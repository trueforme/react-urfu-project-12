import { createContext } from 'react';

export const SocketContext = createContext(null);

export default async function init(socket) {
  return (
    <SocketContext.Provider value={socket}>
      <main>
        <h1>Чат</h1>
      </main>
    </SocketContext.Provider>
  );
}
