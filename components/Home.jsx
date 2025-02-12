// "use client";
// import { useState, useEffect } from "react";

// export default function Home() {
//   const [image, setImage] = useState(null);
//   const [message, setMessage] = useState("");
//   const [userEmail, setUserEmail] = useState("");

//   useEffect(() => {
//     // Assuming the email is stored in localStorage after login
//     const storedEmail = localStorage.getItem("userEmail");
//     if (storedEmail) {
//       setUserEmail(storedEmail);
//     }
//   }, []);

//   const handleFileChange = (e) => {
//     setImage(e.target.files[0]);
//   };

//   const handleUpload = async () => {
//     if (!image) {
//       setMessage("Please select an image.");
//       return;
//     }
//     if (!userEmail) {
//       setMessage("User email not found. Please log in again.");
//       return;
//     }

//     const formData = new FormData();
//     formData.append("file", image);
//     formData.append("email", userEmail); // Send user's email
//     console.log("apiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii")
//     const response = await fetch("/api/upload", {
//       method: "POST",
//       body: formData,
//     });

//     const data = await response.json();
//     console.log("dataaaaa upload", data)
//     if (response.ok) {
//       setMessage("Image uploaded successfully!");
//     } else {
//       setMessage(`Error: ${data.error}`);
//     }
//   };

//   return (
//     <div className="p-5">
//       <input type="file" accept="image/*" multiple onChange={handleFileChange} />
//       <button onClick={handleUpload} className="bg-blue-500 text-white p-2 rounded">
//         Upload Image
//       </button>
//       {message && <p>{message}</p>}
//     </div>
//   );
// }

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
  }, []);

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
      // console.log(`Appending file`, image);
      formData.append(`file`, image);
    });
    
    formData.append("email", userEmail);
    
    console.log("FormData entries:");
    for (let pair of formData.entries()) {
      console.log("pairrr",pair);
    }

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();
    console.log("Upload response:", data);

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
      <input type="file" accept="image/*" multiple onChange={handleFileChange} />
      <button onClick={handleUpload} className="bg-blue-500 text-white p-2 rounded">
        Upload Images
      </button>

      {/* Show selected image previews */}
      {images.length > 0 && (
        <div className="mt-3">
          <h3>Selected Images:</h3>
          <div className="flex gap-2">
            {images.map((image, index) => (
              // <Image key={index} src={URL.createObjectURL(image)} alt={`Preview ${index}`} width="100" height="100" className="rounded" />
              <Image key={index} src={URL.createObjectURL(image)} alt={`Preview ${index}`} width={100} height={100} className="rounded" />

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
              <Image key={index} src={src} alt={`Uploaded ${index}`} width={100} height={100} className="rounded" />
            ))}
          </div>
        </div>
      )}

      {message && <p className="mt-3">{message}</p>}
    </div>
  );
}

