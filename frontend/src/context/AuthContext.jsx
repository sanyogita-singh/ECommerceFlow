import { AuthContext } from "./auth-context";
import {getToken, getSessionVersion, subscribeAuth, loginRequest, logoutRequest, refreshAccessToken} from "../utils/auth";
import { useEffect, useState } from "react";


export function AuthProvider({ children }) {
    const [auth, setAuth] = useState({
        status: "loading",
        sessionVersion: getSessionVersion(),
        error: ""
    });
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let active = true;

        localStorage.removeItem("authToken");
        localStorage.removeItem("refreshToken");

        const startingVersion = getSessionVersion();
        const syncAuth = () => {
            if (!active) return;
            setAuth({
                status: getToken()
                    ? "authenticated"
                    : "anonymous",
                sessionVersion: getSessionVersion(),
                error: ""
            });
        };

        const unsubscribe = subscribeAuth(syncAuth);
        refreshAccessToken()
            .then(syncAuth)
            .catch((error) => {
                if (
                    active &&
                    startingVersion === getSessionVersion()
                ) {
                    setAuth({
                        status: "error",
                        sessionVersion: getSessionVersion(),
                        error: error.message
                    });
                }
            });

        return () => {
            active = false;
            unsubscribe();
        };

    }, [retryCount]);

    const retry = () => {
        setAuth((previous) => ({
            ...previous,
            status: "loading",
            error: ""
        }));
        setRetryCount((count) => count + 1);
    };

    return (
        <AuthContext.Provider
            value={{
                ...auth,
                isLoggedIn:
                    auth.status === "authenticated",
                login: loginRequest,
                logout: logoutRequest,
                retry
            }}>
            {children}
        </AuthContext.Provider>

    );
}
