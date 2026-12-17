import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";

const AuthContext = createContext(null);

const ADMIN_LOGIN_ALIAS_EMAIL =
  process.env.REACT_APP_ADMIN_EMAIL || "admin@awn.local";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const fetchProfile = useCallback(async (currentUser) => {
    if (!supabase || !currentUser) {
      setProfile(null);
      return null;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", currentUser.id)
      .single();

    if (error) {
      setProfile(null);
      return null;
    }

    setProfile(data);
    return data;
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      if (!isSupabaseConfigured || !supabase) {
        if (isMounted) setLoading(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      const currentSession = data?.session ?? null;

      if (isMounted) {
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
      }

      if (currentSession?.user && isMounted) {
        await fetchProfile(currentSession.user);
      }

      if (isMounted) setLoading(false);
    }

    initAuth();

    if (!supabase) return () => {};

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, newSession) => {
        if (!isMounted) return;
        setSession(newSession);
        setUser(newSession?.user ?? null);

        if (newSession?.user) {
          await fetchProfile(newSession.user);
        } else {
          setProfile(null);
        }
        setLoading(false);
      },
    );

    return () => {
      isMounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [fetchProfile]);

  const role = profile?.role || null;
  const isAdmin = role === "admin";

  // Helper to handle errors: explicit English message for admin, loading/halt for non-admin
  const handleOperationError = (
    err,
    fallbackMsg = "Authentication service error.",
  ) => {
    const englishMessage = err?.message || fallbackMsg;
    if (isAdmin) {
      setAuthError(englishMessage);
      console.error("[Admin Auth Error]:", englishMessage);
      return { error: { message: englishMessage, isAdminError: true } };
    }
    // For non-admin users: clear raw error message and halt/keep in loading-like state
    setAuthError("");
    return {
      error: {
        message: "Loading... Please wait a moment.",
        isNonAdminLoadingHalt: true,
      },
    };
  };

  const signUpUser = async ({
    fullName,
    email,
    password,
    role: requestedRole = "donor",
    donorType = "individual",
    venueName = "",
    facebookUrl = "",
    phonePrimary = "",
    phoneSecondary = "",
  }) => {
    setAuthError("");
    if (!supabase) {
      return {
        error: {
          message: isAdmin
            ? "Supabase client is not configured."
            : "Loading... Please wait a moment.",
        },
      };
    }

    const allowedRoles = ["donor", "charity", "volunteer", "beneficiary"];
    const safeRole = allowedRoles.includes(requestedRole)
      ? requestedRole
      : "donor";
    const safeDonorType =
      safeRole === "donor"
        ? donorType === "venue"
          ? "venue"
          : "individual"
        : null;

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role: safeRole,
          donor_type: safeDonorType,
          venue_name: safeDonorType === "venue" ? venueName.trim() : "",
          facebook_url: safeDonorType === "venue" ? facebookUrl.trim() : "",
          phone_primary: phonePrimary.trim(),
          phone_secondary: phoneSecondary.trim(),
        },
      },
    });

    if (error) {
      return handleOperationError(error, "Sign up failed.");
    }

    return { data, error: null };
  };

  const signInUser = async ({ emailOrAlias, password }) => {
    setAuthError("");
    if (!supabase) {
      return {
        error: {
          message: isAdmin
            ? "Supabase client is not configured."
            : "Loading... Please wait a moment.",
        },
      };
    }

    const trimmed = emailOrAlias.trim();
    const resolvedEmail =
      trimmed.toLowerCase() === "admin" ? ADMIN_LOGIN_ALIAS_EMAIL : trimmed;

    const { data, error } = await supabase.auth.signInWithPassword({
      email: resolvedEmail,
      password,
    });

    if (error) {
      // Check if the signed-in profile is admin or if error occurred during sign-in
      const msg = error.message || "Invalid login credentials.";
      setAuthError(msg);
      return { error: { message: msg } };
    }

    return { data, error: null };
  };

  const signOutUser = async () => {
    setAuthError("");
    if (!supabase) return { error: null };
    const { error } = await supabase.auth.signOut();
    if (error) {
      return handleOperationError(error, "Sign out failed.");
    }
    setProfile(null);
    return { error: null };
  };

  const refreshProfile = async () => {
    if (user) {
      return await fetchProfile(user);
    }
    return null;
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        role,
        isAdmin,
        loading,
        authError,
        setAuthError,
        isSupabaseConfigured,
        signUpUser,
        signInUser,
        signOutUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
