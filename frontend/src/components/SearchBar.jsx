import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { Search } from "lucide-react";

function SearchBar(){
    const navigate=useNavigate();
    const {pathname} = useLocation();
    const [searchParams] = useSearchParams();

    const currentSearch=searchParams.get("search") || "";

    const handleSearch = (e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const query = formData.get("search").trim();
        const params = new URLSearchParams(searchParams);

        if (query) {
            params.set("search", query);
        } else {
            params.delete("search");
        }
        params.delete("page");

        const queryString= params.toString();
        navigate(queryString ? `/?${queryString}` : "/");
    };

    return (
        <form
            key={`${pathname}-${currentSearch}`}
            onSubmit={handleSearch}
            className="flex items-center gap-3
                       bg-stone-100 border border-stone-200
                       rounded-full px-4 py-2
                       focus-within:border-emerald-800">
            <Search
                size={20}
                className="text-stone-500 shrink-0"
            />
            <input
                type="search"
                name="search"
                aria-label="Search products"
                defaultValue={currentSearch}
                placeholder="Search for products..."
                className="min-w-0 flex-1 bg-transparent
                           outline-none text-sm"/>

            <button
                type="submit"
                className="bg-emerald-900 text-white
                           rounded-full px-4 py-2
                           text-sm hover:bg-emerald-800">
                Search
            </button>
        </form>
    );
}

export default SearchBar;