import React from 'react';
import dynamic from 'next/dynamic';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

// Dynamically import HousesPage with SSR disabled
const HousesPage = dynamic(() => import('@/components/houses'), { ssr: false });

const Projects = () => {
    return <HousesPage />;
};

export default Projects;

export async function getServerSideProps({ locale }) {
    return {
        props: {
            ...(await serverSideTranslations(locale, ['common', 'home'])),
        },
    };
}
