import React from 'react';
import dynamic from 'next/dynamic';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

// Dynamically import HomePage with SSR disabled
const HomePage = dynamic(() => import('@/components/home'), { ssr: false });

export default function Home() {
  return (
    <>
      <HomePage />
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
