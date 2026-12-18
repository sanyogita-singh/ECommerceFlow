import { useSearchParams } from "react-router-dom";

function Pagination({ currentPage, totalPages }) {

    const [searchParams, setSearchParams] =useSearchParams();

    const goToPage = (page) => {

        if (
            page < 1 ||
            page > totalPages ||
            page === currentPage
        ) {
            return;
        }

        const params = new URLSearchParams(searchParams);

        if (page === 1) {
            params.delete("page");
        } else {
            params.set("page", String(page));
        }

        setSearchParams(params);
    };

    if (totalPages <= 1) {
        return null;
    }

    const start = Math.max(
        1,
        Math.min(currentPage - 2, totalPages - 4)
    );

    const end = Math.min(totalPages, start + 4);

    const pages = Array.from(
        { length: end - start + 1 },
        (_, index) => start + index
    );

    return (

        <nav
            aria-label="Product pagination"
            className="flex flex-wrap justify-center
                       items-center gap-2 mt-10"
        >

            <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="border rounded-lg px-4 py-2
                           hover:bg-gray-100
                           disabled:opacity-40
                           disabled:cursor-not-allowed"
            >
                Previous
            </button>

            {pages.map((page) => (

                <button
                    key={page}
                    onClick={() => goToPage(page)}
                    aria-current={
                        currentPage === page
                            ? "page"
                            : undefined
                    }
                    className={`px-4 py-2 border rounded-lg

                        ${currentPage === page
                            ? "bg-emerald-800 text-white"
                            : "bg-white hover:bg-gray-100"}
                    `}
                >
                    {page}
                </button>

            ))}

            <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="border rounded-lg px-4 py-2
                           hover:bg-gray-100
                           disabled:opacity-40
                           disabled:cursor-not-allowed"
            >
                Next
            </button>

        </nav>
    );
}

export default Pagination;