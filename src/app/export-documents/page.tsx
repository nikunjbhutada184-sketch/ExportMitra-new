"use client";

import { useState } from "react";

type ApiResponse = {
  hsCode: string;
  productName: string;
  country: string;
  category: string | null;
  subCategory: string | null;
  documents: {
    common: string[];
    productSpecific: string[];
    countrySpecific: string[];
    conditional: string[];
    all: string[];
  };
};

export default function ExportDocumentsPage() {
  const [hsCode, setHsCode] = useState("");
  const [productName, setProductName] = useState("");
  const [country, setCountry] = useState("");
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setData(null);

    try {
      const res = await fetch("/api/export-documents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          hsCode,
          productName,
          country,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Failed to fetch documents");
      }

      setData(result);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Export Document Finder</h1>

      <form onSubmit={handleSubmit} className="space-y-4 border p-4 rounded-xl">
        <div>
          <label className="block mb-1 font-medium">HS Code</label>
          <input
            type="text"
            value={hsCode}
            onChange={(e) => setHsCode(e.target.value)}
            placeholder="e.g. 080450"
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Product Name</label>
          <input
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="e.g. Mango Pulp"
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Target Country</label>
          <input
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="e.g. UAE"
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          {loading ? "Checking..." : "Get Documents"}
        </button>
      </form>

      {error && (
        <div className="mt-4 text-red-600 font-medium">{error}</div>
      )}

      {data && (
        <div className="mt-8 space-y-6">
          <div className="border rounded-xl p-4">
            <h2 className="text-xl font-semibold mb-2">Result</h2>
            <p><strong>HS Code:</strong> {data.hsCode}</p>
            <p><strong>Product:</strong> {data.productName}</p>
            <p><strong>Country:</strong> {data.country}</p>
            <p><strong>Category:</strong> {data.category ?? "Not matched"}</p>
            <p><strong>Subcategory:</strong> {data.subCategory ?? "Not matched"}</p>
          </div>

          <div className="border rounded-xl p-4">
            <h3 className="font-semibold mb-2">Common Documents</h3>
            <ul className="list-disc pl-5">
              {data.documents.common.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>

          <div className="border rounded-xl p-4">
            <h3 className="font-semibold mb-2">Product-Specific Documents</h3>
            <ul className="list-disc pl-5">
              {data.documents.productSpecific.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>

          <div className="border rounded-xl p-4">
            <h3 className="font-semibold mb-2">Country-Specific Documents</h3>
            <ul className="list-disc pl-5">
              {data.documents.countrySpecific.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>

          <div className="border rounded-xl p-4">
            <h3 className="font-semibold mb-2">Conditional Documents</h3>
            <ul className="list-disc pl-5">
              {data.documents.conditional.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>

          <div className="border rounded-xl p-4 bg-gray-50">
            <h3 className="font-semibold mb-2">Final Combined List</h3>
            <ul className="list-disc pl-5">
              {data.documents.all.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}