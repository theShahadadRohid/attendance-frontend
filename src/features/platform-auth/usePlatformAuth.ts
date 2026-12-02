import { useContext } from "react";

import { PlatformAuthContext } from "./platform-auth.context";

export function usePlatformAuth() {
  const context = useContext(PlatformAuthContext);

  if (!context) {
    throw new Error(
      "usePlatformAuth must be used inside PlatformAuthProvider.",
    );
  }

  return context;
}
