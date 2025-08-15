import React from 'react';
import dynamic from 'next/dynamic';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

// Dynamically import LoginPage with SSR disabled
const LoginPage = dynamic(() => import('@/components/login'), { ssr: false });

export default function Login() {
  return (
    <>
      <LoginPage />
    </>
  );
}

export async function getServerSideProps({ locale }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['common', 'home'])),
    },
  };
}
