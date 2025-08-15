import React from 'react';
import dynamic from 'next/dynamic';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

// Dynamically import ProjectsPage with SSR disabled
const ProjectsPage = dynamic(() => import('@/components/users'), { ssr: false });

const Projects = () => {
    return <ProjectsPage />;
};

export default Projects;

export async function getServerSideProps({ locale }) {
    return {
        props: {
            ...(await serverSideTranslations(locale, ['common', 'home'])),
        },
    };
}
