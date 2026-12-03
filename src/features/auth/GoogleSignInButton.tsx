import { useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { NeuButton } from "@/components/ui-kit";
import { useAuth } from "./AuthContext";

export function GoogleSignInButton() {
  const { loginWithGoogleToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setLoading(true);
        setError(null);
        await loginWithGoogleToken(tokenResponse.access_token);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Login failed");
      } finally {
        setLoading(false);
      }
    },
    onError: () => setError("Google sign-in popup was closed or failed."),
  });

  return (
    <div className="space-y-2">
      <NeuButton
        variant="primary"
        size="lg"
        onClick={() => login()}
        disabled={loading}
        className="w-full"
      >
        {loading ? "Signing in..." : "Continue with Google"}
      </NeuButton>
      {error && <p className="text-xs text-red-500 text-center">{error}</p>}
    </div>
  );
}