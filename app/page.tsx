"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);

  const [form, setForm] = useState({
    name: "",
    price: "",
    quantity: "",
    location: "",
    image: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const res = await axios.get("http://localhost:5000/api/products");
    setProducts(res.data);
  };

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: any) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setForm({ ...form, image: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (editingId) {
      await axios.put(
        `http://localhost:5000/api/products/${editingId}`,
        {
          ...form,
          price: Number(form.price),
          quantity: Number(form.quantity),
        }
      );
      setEditingId(null);
    } else {
      await axios.post("http://localhost:5000/api/products", {
        ...form,
        price: Number(form.price),
        quantity: Number(form.quantity),
      });
    }

    fetchProducts();

    setForm({
      name: "",
      price: "",
      quantity: "",
      location: "",
      image: "",
    });
  };

  const deleteProduct = async (id: string) => {
    await axios.delete(`http://localhost:5000/api/products/${id}`);
    fetchProducts();
  };

  // 🔍 Filter + 💰 Sort Logic
  let filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesLocation = locationFilter
      ? product.location === locationFilter
      : true;

    return matchesSearch && matchesLocation;
  });

  if (sortOrder === "low") {
    filteredProducts = [...filteredProducts].sort(
      (a, b) => a.price - b.price
    );
  } else if (sortOrder === "high") {
    filteredProducts = [...filteredProducts].sort(
      (a, b) => b.price - a.price
    );
  }

  return (
    <main className="min-h-screen bg-green-50 p-10">
      <h1 className="text-4xl font-bold text-green-700 mb-8">
        ZeroSpoil Marketplace
      </h1>

      <h2 className="text-xl font-semibold mb-4">
        {editingId ? "Update Product" : "Add Product"}
      </h2>

      {/* Add Product Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow-md mb-10"
      >
        <div className="grid grid-cols-2 gap-4">
          <input
            name="name"
            placeholder="Product Name"
            value={form.name}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          />
          <input
            name="price"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          />
          <input
            name="quantity"
            placeholder="Quantity"
            value={form.quantity}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          />
          <input
            name="location"
            placeholder="Location"
            value={form.location}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          />

          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="border p-2 rounded col-span-2"
          />
        </div>

        <button
          type="submit"
          className={`mt-4 px-6 py-2 rounded text-white ${
            editingId ? "bg-yellow-500" : "bg-green-600"
          }`}
        >
          {editingId ? "Update Product" : "Add Product"}
        </button>
      </form>

      {/* 🔍 Search + Filter + Sort */}
      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Search product..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border p-2 rounded w-1/3"
        />

        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="border p-2 rounded w-1/3"
        >
          <option value="">All Locations</option>
          {[...new Set(products.map((p) => p.location))].map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="border p-2 rounded w-1/3"
        >
          <option value="">Sort By Price</option>
          <option value="low">Low → High</option>
          <option value="high">High → Low</option>
        </select>
      </div>

      {/* Product List */}
      <div className="grid grid-cols-3 gap-6">
        {filteredProducts.length === 0 && (
          <p className="text-gray-500 col-span-3">
            No products found.
          </p>
        )}

        {filteredProducts.map((product) => (
          <div key={product._id} className="bg-white p-6 rounded shadow">
            {product.image && (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-40 object-cover rounded mb-3"
              />
            )}

            <h2 className="text-xl font-bold">{product.name}</h2>
            <p>Price: ₹{product.price}</p>
            <p>Quantity: {product.quantity}</p>
            <p>Location: {product.location}</p>

            <button
              onClick={() => deleteProduct(product._id)}
              className="mt-3 bg-red-500 text-white px-3 py-1 rounded"
            >
              Delete
            </button>

            <button
              onClick={() => {
                setForm({
                  name: product.name,
                  price: product.price,
                  quantity: product.quantity,
                  location: product.location,
                  image: product.image || "",
                });
                setEditingId(product._id);
              }}
              className="mt-3 ml-2 bg-yellow-500 text-white px-3 py-1 rounded"
            >
              Edit
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
