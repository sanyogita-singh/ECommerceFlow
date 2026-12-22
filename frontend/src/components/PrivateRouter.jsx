import {Navigate, Outlet, useLocation} from 'react-router-dom';
import {useAuth} from '../context/auth-context';


export default function PrivateRouter() {
    const { status, error, retry } = useAuth();
    const location = useLocation();

    if (status === "loading") {
        return (
            <p className="text-center py-16">
                Checking your session...
            </p>
        );
    }

    if (status === "error") {
        return (
            <div className="text-center py-16">
                <p>{error}</p>
                <button
                    onClick={retry}
                    className="bg-emerald-900 text-white
                               rounded-lg px-4 py-2 mt-4"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (status !== "authenticated") {
        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: location.pathname + location.search
                }}
            />
        );
    }
    return <Outlet />;
}