import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { generateClient } from "aws-amplify/api";
import { fetchUserAttributes } from "aws-amplify/auth";
import { getMyProfile, saveProfile } from "../graphql/operations";

const client = generateClient();
const ProfileContext = createContext(null);

export const useProfile = () => useContext(ProfileContext);

async function getEmail() {
  try {
    const attrs = await fetchUserAttributes();
    return attrs.email ?? null;
  } catch {
    return null;
  }
}

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [setupRole, setSetupRole] = useState(null); // null = no setup screen

  // E-Mail für bestehende Profile nachtragen (damit der Admin Kontakt aufnehmen kann)
  const syncEmail = useCallback(async (p) => {
    if (!p || p.email) return;
    const email = await getEmail();
    if (!email) return;
    try {
      const res = await client.graphql({
        query: saveProfile,
        variables: {
          input: {
            displayName: p.displayName,
            role: p.role,
            carType: p.carType ?? null,
            carSeats: p.carSeats ?? null,
            email,
          },
        },
      });
      setProfile((prev) => ({ ...prev, ...res.data.saveProfile }));
    } catch (e) {
      console.log("EMAIL SYNC ERROR:", e.errors ?? e);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await client.graphql({ query: getMyProfile });
      const p = res.data.getMyProfile;
      setProfile(p);
      syncEmail(p);
    } catch (e) {
      console.log("PROFILE ERROR:", e.errors ?? e);
      setError("Could not load your profile.");
    } finally {
      setLoading(false);
    }
  }, [syncEmail]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (input) => {
    const email = await getEmail();
    const res = await client.graphql({
      query: saveProfile,
      variables: { input: email ? { ...input, email } : input },
    });
    setProfile((prev) => ({ ...prev, ...res.data.saveProfile }));
    return res.data.saveProfile;
  };

  return (
    <ProfileContext.Provider
      value={{
        profile,
        loading,
        error,
        reload: load,
        save,
        setupRole,
        openSetup: (role) => setSetupRole(role),
        closeSetup: () => setSetupRole(null),
        applyProfile: setProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}
