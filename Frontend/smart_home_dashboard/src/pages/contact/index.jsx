import React from 'react';
import dynamic from 'next/dynamic';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

// Dynamically import ContactPage with SSR disabled
const ContactPage = dynamic(() => import('@/components/contact'), { ssr: false });

const Projects = () => {
    return <ContactPage />;
};

export default Projects;

export async function getServerSideProps({ locale }) {
    return {
        props: {
            ...(await serverSideTranslations(locale, ['common', 'home'])),
        },
    };
}
