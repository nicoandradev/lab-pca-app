import { useState } from 'react';
import { auth, type User } from './lib/api';
import { Login } from './pages/Login';
import { Todos } from './pages/Todos';

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  // Hay token pero no user en memoria: viene de un refresh.
  // Simplificación deliberada — pedir el email de vuelta es más honesto
  // que decodificar el JWT en el cliente, y esta app no es el punto.
  const hasToken = Boolean(auth.token);

  function handleLogout() {
    auth.clear();
    setUser(null);
  }

  if (!user || !hasToken) {
    return <Login onAuthenticated={setUser} />;
  }

  return <Todos email={user.email} onLogout={handleLogout} />;
}
