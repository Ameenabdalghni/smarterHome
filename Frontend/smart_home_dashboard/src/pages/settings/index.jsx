import React from 'react';
import dynamic from 'next/dynamic';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

// Dynamically import SettingsPage with SSR disabled
const SettingsPage = dynamic(() => import('@/components/settings'), { ssr: false });

const Index = () => {
    return <SettingsPage />;
};

export default Index;

export async function getServerSideProps({ locale }) {
    return {
        props: {
            ...(await serverSideTranslations(locale, ['common', 'home'])),
        },
    };
}
