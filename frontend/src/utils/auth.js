let accessToken = null;
let sessionVersion = 0;
let refreshRequest = null;

const listeners = new Set();

export const getToken = () => accessToken;
export const getSessionVersion = () => sessionVersion;

export const subscribeAuth = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

const notifyAuth = () => {
    listeners.forEach((listener) => listener());
};

const clearSession = () => {
    accessToken = null;
    sessionVersion++;
    notifyAuth();
};

const postAuth = async (path, body = {}) => {

    const csrfResponse = await fetch(
        "/api/token/csrf/",
        {
            credentials: "same-origin",
            cache: "no-store"
        }
    );

    if (!csrfResponse.ok) {
        throw new Error("Failed to obtain CSRF token");
    }
    const { csrfToken } = await csrfResponse.json();

    return fetch(path, {
        method: "POST",
        credentials: "same-origin",
        headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfToken
        },
        body: JSON.stringify(body)
    });
};

export const loginRequest = async (credentials) => {

    const response = await postAuth(
        "/api/token/",
        credentials
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.access) {
        throw new Error(
            data.detail || "Login failed"
        );
    }

    accessToken = data.access;
    sessionVersion++;
    notifyAuth();
    return data;
};

export const refreshAccessToken = () => {

    const version = sessionVersion;

    // Reuse an already running refresh request
    if (refreshRequest?.version === version) {
        return refreshRequest.promise;
    }

    const promise = (async () => {
        const response = await postAuth(
            "/api/token/refresh/"
        );

        if (version !== sessionVersion) {
            return null;
        }

        if (response.status === 401 ||
            response.status === 400) {
            clearSession();
            return null;
        }

        if (!response.ok) {
            throw new Error("Unable to refresh session");
        }

        const data = await response.json();

        if (version !== sessionVersion) {
            return null;
        }

        accessToken = data.access;
        notifyAuth();
        return accessToken;

    })().finally(() => {
        if (refreshRequest?.promise === promise) {
            refreshRequest = null;
        }
    });

    refreshRequest = {
        version,
        promise
    };
    return promise;
};

export const logoutRequest = async () => {
    const response = await postAuth(
        "/api/token/logout/"
    );

    if (!response.ok) {
        throw new Error("Logout failed. Please try again.");
    }
    clearSession();
};

export const authFetch = async (url, options = {}) => {

    const requestUrl = new URL(
        url,
        window.location.origin
    );

    if (requestUrl.origin !== window.location.origin) {
        throw new Error(
            "Authenticated requests must use the same origin"
        );
    }

    const originalToken = getToken();
    const version = sessionVersion;
    const sendRequest = (token) => {
        const headers = new Headers(options.headers);

        if (token) {
            headers.set(
                "Authorization",
                `Bearer ${token}`
            );
        } else {
            headers.delete("Authorization");
        }

        return fetch(requestUrl, {
            ...options, headers, credentials: "same-origin"
        });
    };

    const response = await sendRequest(originalToken);

    if (
        response.status !== 401 ||
        !originalToken ||
        version !== sessionVersion
    ) {
        return response;
    }

    const newToken = getToken() !== originalToken
        ? getToken()
        : await refreshAccessToken();

    if (!newToken || version !== sessionVersion) {
        return response;
    }

    return sendRequest(newToken);
};