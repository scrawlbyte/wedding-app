// "use client";

// import Link from "next/link";
// import { useState } from "react";
// import { signIn } from "next-auth/react";
// import { useRouter } from "next/navigation";

// export default function LoginForm() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");

//   const router = useRouter();

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       const res = await signIn("credentials", {
//         email,
//         password,
//         redirect: false,
//       });

//       if (res.error) {
//         setError("Invalid Credentials");
//         return;
//       }

//       router.replace("dashboard");
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   return (
//     <div className="grid place-items-center h-screen">
//       <div className="shadow-lg p-5 rounded-lg border-t-4 border-green-400">
//         <h1 className="text-xl font-bold my-4">Login</h1>

//         <form onSubmit={handleSubmit} className="flex flex-col gap-3">
//           <input
//             onChange={(e) => setEmail(e.target.value)}
//             type="text"
//             placeholder="Email"
//           />
//           <input
//             onChange={(e) => setPassword(e.target.value)}
//             type="password"
//             placeholder="Password"
//           />
//           <button className="bg-green-600 text-white font-bold cursor-pointer px-6 py-2">
//             Login
//           </button>
//           {error && (
//             <div className="bg-red-500 text-white w-fit text-sm py-1 px-3 rounded-md mt-2">
//               {error}
//             </div>
//           )}

//           <Link className="text-sm mt-3 text-right" href={"/register"}>
//             Don't have an account? <span className="underline">Register</span>
//           </Link>
//         </form>
//       </div>
//     </div>
//   );
// }

"use client";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginForm() {
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();


  const router = useRouter();

  const onSubmit = async (data) => {
    try {
      setError("")
      const res = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });
      console.log("resss",res);

      if (res.error) {
        // alert("Invalid Credentials")
        setError("Invalid Credentials")
        throw new Error("Invalid Credentials");
      }

      router.replace("dashboard");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="grid place-items-center h-screen">
      <div className="shadow-lg p-5 rounded-lg border-t-4 border-green-400">
        <h1 className="text-xl font-bold my-4">Login</h1>
        {/* Error Message */}
        {error && (
          <div className="bg-red-500 text-white text-sm py-2 px-3 rounded-md mb-3 text-center">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          {/* Email Field */}
          <input
            {...register("email", { required: "Email is required" })}
            type="email"
            placeholder="Email"
            className="border p-2 rounded"
          />
          {errors.email && (
            <p className="text-red-500 text-sm">{errors.email.message}</p>
          )}

          {/* Password Field */}
          <input
            {...register("password", { required: "Password is required" })}
            type="password"
            placeholder="Password"
            className="border p-2 rounded"
          />
          {errors.password && (
            <p className="text-red-500 text-sm">{errors.password.message}</p>
          )}

          {/* Login Button */}
          <button className="bg-green-600 text-white font-bold cursor-pointer px-6 py-2 rounded">
            Login
          </button>

          {/* Register Link */}
          <Link className="text-sm mt-3 text-right" href="/register">
            Don&apos;t have an account? <span className="underline">Register</span>
          </Link>
        </form>
      </div>
    </div>
  );
}

// "use client";
// import Link from "next/link";
// import { useForm } from "react-hook-form";
// import { useState } from "react";
// import { signIn } from "next-auth/react";
// import { useRouter } from "next/navigation";

// export default function LoginForm() {
//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm();

//   const [error, setError] = useState(""); // State to handle login errors
//   const router = useRouter();

//   const onSubmit = async (data) => {
//     setError(""); // Clear previous errors
//     try {
//       const res = await signIn("credentials", {
//         email: data.email,
//         password: data.password,
//         redirect: false,
//       });

//       if (res.error) {
//         setError("Invalid Credentials");
//         return;
//       }

//       router.replace("dashboard");
//     } catch (err) {
//       console.error(err);
//       setError("Something went wrong. Please try again.");
//     }
//   };

//   return (
//     <div className="grid place-items-center h-screen">
//       <div className="shadow-lg p-5 rounded-lg border-t-4 border-green-400 w-96">
//         <h1 className="text-xl font-bold my-4 text-center">Login</h1>

//         {/* Error Message */}
//         {error && (
//           <div className="bg-red-500 text-white text-sm py-2 px-3 rounded-md mb-3 text-center">
//             {error}
//           </div>
//         )}

//         <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
//           {/* Email Field */}
//           <input
//             {...register("email", { required: "Email is required" })}
//             type="email"
//             placeholder="Email"
//             className="border p-2 rounded"
//           />
//           {errors.email && (
//             <p className="text-red-500 text-sm">{errors.email.message}</p>
//           )}

//           {/* Password Field */}
//           <input
//             {...register("password", { required: "Password is required" })}
//             type="password"
//             placeholder="Password"
//             className="border p-2 rounded"
//           />
//           {errors.password && (
//             <p className="text-red-500 text-sm">{errors.password.message}</p>
//           )}

//           {/* Login Button */}
//           <button className="bg-green-600 text-white font-bold cursor-pointer px-6 py-2 rounded">
//             Login
//           </button>

//           {/* Register Link */}
//           <Link className="text-sm mt-3 text-right" href="/register">
//             Don'thave an account? <span className="underline">Register</span>
//           </Link>
//         </form>
//       </div>
//     </div>
//   );
// }


