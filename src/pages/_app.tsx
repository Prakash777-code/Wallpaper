import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Navbar from "@/components/Layout/Navbar";
import { Toaster } from "react-hot-toast";
import { useRouter } from "next/router";
import AdminLayout from "@/components/Layout/adminSideDrawer";

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  const isAdmin = router.pathname.startsWith("/admin");
  const hidNavbar =
    router.pathname === "/login" || router.pathname === "/register";

  return (
    <>
      {isAdmin ? (
        <AdminLayout>
          <Component {...pageProps} />
        </AdminLayout>
      ) : (
        <>
          {!hidNavbar && <Navbar />}
          <Component {...pageProps} />
        </>
      )}

      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#09090b",
            color: "#fff",
            border: "1px solid #27272a",
          },
        }}
      />
    </>
  );
}