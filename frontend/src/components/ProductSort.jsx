import { useSearchParams } from 'react-router-dom';

function ProductSort(){

    const [searchParams, setSearchparams] = useSearchParams();
    const ordering= searchParams.get("ordering") ||"";
    
    const handleSort = (e) => {
        const value= e.target.value;
        const params = new URLSearchParams(searchParams);

        if (value) {
            params.set("ordering",value);
        } else {
            params.delete("ordering");
        }
        params.delete("page");
        setSearchparams(params)
    };

    return (
       <div className="flex items-center gap-3">

            <label
                htmlFor="product-sort"
                className="font-medium text-gray-600"
            >
                Sort by:
            </label>

            <select
                id="product-sort"
                value={ordering}
                onChange={handleSort}
                className="border border-gray-300
                           rounded-lg px-3 py-2 bg-white"
            >
                <option value="">
                    Newest Arrivals
                </option>

                <option value="price,id">
                    Price: Low to High
                </option>

                <option value="-price,id">
                    Price: High to Low
                </option>

                <option value="name,id">
                    Name: A to Z
                </option>

                <option value="-name,id">
                    Name: Z to A
                </option>

            </select>

        </div>
    );
}

export default ProductSort;