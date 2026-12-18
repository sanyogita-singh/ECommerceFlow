import { useNavigate, useSearchParams } from "react-router-dom";

function SearchBar(){
    const navigate=useNavigate();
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
            key={currentSearch}
            onSubmit={handleSearch}
            className="flex w-full md:flex-1 md:max-w-lg
                       order-last md:order-none">
            <input
                type="search"
                name="search"
                aria-label="Search products"
                defaultValue={currentSearch}
                placeholder="Search for products..."
                className="w-full border border-gray-300
                           rounded-l-lg px-4 py-2
                           focus:outline-none
                           focus:border-emerald-700"/>

            <button
                type="submit"
                className="bg-emerald-800 text-white
                           px-5 py-2 rounded-r-lg
                           hover:bg-emerald-900">
                Search
            </button>
        </form>
    );
}

export default SearchBar;