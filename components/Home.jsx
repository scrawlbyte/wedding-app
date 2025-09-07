"use client";
import { useState, useEffect } from "react";
import Image from "next/image";

export default function Home() {
  const [images, setImages] = useState([]); // Store multiple images
  const [message, setMessage] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [uploadedImages, setUploadedImages] = useState([]); // Store uploaded images

  useEffect(() => {
    const storedEmail = localStorage.getItem("userEmail");
    if (storedEmail) setUserEmail(storedEmail);
  }, [router]);

  // Handle multiple file selection
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files); // Convert FileList to Array
    setImages(files);
  };

  // Upload images
  const handleUpload = async () => {
    if (images.length === 0) {
      setMessage("Please select at least one image.");
      return;
    }
    if (!userEmail) {
      setMessage("User email not found. Please log in again.");
      return;
    }
    const formData = new FormData();
    images.forEach((image, index) => {
      formData.append(`file`, image);
    });

    formData.append("email", userEmail);

    for (let pair of formData.entries()) {
    }

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();
    if (response.ok) {
      setMessage("Images uploaded successfully!");
      setImages([]);
      setUploadedImages(data.uploadedFiles || []);
    } else {
      setImages([]);
      setUploadedImages([]);
      setMessage(`Error: ${data.error}`);
    }
  };

  return (
    <div className="p-5">
      <input
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
      />
      <button
        onClick={handleUpload}
        className="bg-blue-500 text-white p-2 rounded"
      >
        Upload Images
      </button>

      {/* Show selected image previews */}
      {images.length > 0 && (
        <div className="mt-3">
          <h3>Selected Images:</h3>
          <div className="flex gap-2">
            {images.map((image, index) => (
              // <Image key={index} src={URL.createObjectURL(image)} alt={`Preview ${index}`} width="100" height="100" className="rounded" />
              <Image
                key={index}
                src={URL.createObjectURL(image)}
                alt={`Preview ${index}`}
                width={100}
                height={100}
                className="rounded"
              />
            ))}
          </div>
        </div>
      )}

      {/* Show uploaded images */}
      {uploadedImages.length > 0 && (
        <div className="mt-3">
          <h3>Uploaded Images:</h3>
          <div className="flex gap-2">
            {uploadedImages.map((src, index) => (
              <Image
                key={index}
                src={src}
                alt={`Uploaded ${index}`}
                width={100}
                height={100}
                className="rounded"
              />
            ))}
          </div>
        </div>
      )}

      {message && <p className="mt-3">{message}</p>}
    </div>
  );
}
