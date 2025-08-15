
import Head from 'next/head'
import '@/styles/globals.scss'
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router'
import Layout from '@/components/tmp/layout';
import { RouterProvider } from '@/context/router';
import RouteGuard from '@/config/routeGuard';
import { Toaster } from 'react-hot-toast';
import { Slide, ToastContainer } from 'react-toastify';
import { appWithTranslation } from 'next-i18next'
import { useEffect } from 'react';

const App = ({ Component, pageProps }) => {
  const router = useRouter();
  const { locale } = router;

  useEffect(() => {
    if (locale === "en") {
      document.querySelector("body").classList.remove("rtl");
      localStorage.setItem("smh-admin:lang", "en");
    } else if (locale === "ar") {
      document.querySelector("body").classList.add("rtl");
      localStorage.setItem("smh-admin:lang", "ar");
    } else {
      document.querySelector("body").classList.add("rtl");
      localStorage.setItem("smh-admin:lang", "h");
    }
  }, [locale]);

  return (
    <>
      <Head>
        <title>Smart Home | Admin</title>
      </Head>
      {router.pathname === '/login' ?
        <RouteGuard>
          <Component {...pageProps} />
        </RouteGuard>
        :
        <RouterProvider>
          <Layout>
            <RouteGuard>
              <Component {...pageProps} />
            </RouteGuard>
          </Layout>
        </RouterProvider>
      }
      <Toaster position="center" reverseOrder={true} />
      <ToastContainer
        rtl={true}
        transition={Slide}
        className={'toast-container'}
        pauseOnHover
      />
    </>
  )
}

export default appWithTranslation(App)
