import Footer from "@/components/tmp/footer";
import Header from "@/components/tmp/header";
import "@/styles/globals.scss";
import Head from "next/head";
import { Toaster } from "react-hot-toast";
import 'react-loading-skeleton/dist/skeleton.css';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>Smart Home</title>
      </Head>
      <Header />
      <Component {...pageProps} />
      <Footer />
      <Toaster position="center" reverseOrder={true} />

    </>
  )
}
