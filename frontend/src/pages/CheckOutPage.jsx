import { useState } from 'react';
import  { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CardContext';
import { authFetch } from '../utils/auth';

function CheckOutPage() {
    const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;
    const navigate = useNavigate();
    const { clearCart } = useCart();

    const [form, setForm] = useState({
        name:"",
        address:"",
        phone:"",
        payment_methos:"COD",
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const handleChange = (e) => {
        setForm({...form, [e.target.name] : e.target.value,});
    }

    const handleSubmit = async(e)=>{
        e.preventDefault();
        setLoading(true);
        setMessage("");
        try {
            const res = await authFetch(`${BASE_URL}/api/orders/create/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(form),
            });
            const data=await res.json();
            if(res.status === 201){
                setMessage("Order Placed Successfully!");
                authFetch(`${BASE_URL}/api/cart/`);
                clearCart();
                setTimeout(()=>{
                    navigate('/');
            },2000);
            }else{
                setMessage("CheckOut Failed!");
            }
    } catch(error){
        setMessage("CheckOut Failed!");
    } finally {
        setLoading(false);
    }     
    }


    return(
        <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center w-full">
            <div className='bg-white p-8 rounded-lg shadow-lg w-full max-w-md'>
                <h1 className='text-3xl font-bold mb-4 text-center'>CheckOut</h1>
                <form onSubmit ={handleSubmit} className="space-y-4">
                    
                    <input type="text" name="name" placeholder="Full Name" value={form.name} 
                    onChange={handleChange} required className='w-full border rounded-lg p-2'/>
                    
                    <textarea name="address" placeholder='Full Address' value={form.address}
                    onChange={handleChange} required className="w-full border rounded-lg p-2"/>
                    
                    <input type="tel" name="phone" placeholder="Phone Number" value={form.phone}
                    onChange={handleChange} required className='w-full border rounded-lg p-2'/>
                    
                    <select name="payment_method" value={form.payment_method} 
                    onChange={handleChange} required className='w-full border rounded-lg p-2'>
                        <option value="COD">Cash on delivery</option>
                        <option value="CreditCard">Online Payment</option>
                    </select>
                    <button type="submit" className='w-full bg-blue-500 text-white p-2 rounded-lg' disabled={loading}>
                        {loading ? "Loading..." : "Place Order"}
                    </button>
                    {message && (
                        <p className='text-center text-green-700 font-bold text-lg mt-4'>{message}</p>
                    )}
                </form>
            </div>
        </div>
    )
}
export default CheckOutPage;