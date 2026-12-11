import { useEffect, useState } from "react";
import { useTvScale } from "./hooks";
import { Login } from "./screens/Login";
import { LoungeScreen } from "./screens/LoungeScreen";
import { ROLE_LABEL, loadUser, saveUser, type PortalUser } from "./session";

export default function App() {
  useTvScale();
  const [user, setUserState] = useState<PortalUser | null>(loadUser);
  const setUser = (u: PortalUser | null) => { saveUser(u); setUserState(u); };

  // After midnight the screen goes back to the login page.
  useEffect(() => {
    if (!user) return;
    const t = setInterval(() => { if (!loadUser()) setUserState(null); }, 60_000);
    return () => clearInterval(t);
  }, [user]);

  if (!user) return <Login onLogin={setUser} />;
  return <LoungeScreen user={{ name: user.name, role: ROLE_LABEL[user.role] }} onSignOut={() => setUser(null)} />;
}
