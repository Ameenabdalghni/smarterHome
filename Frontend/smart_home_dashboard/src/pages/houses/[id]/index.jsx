import HousePage from '@/components/houses/view'
import ProjectPage from '@/components/users/view'
import houses from '@/controllers/houses'
import { serverSideTranslations } from 'next-i18next/serverSideTranslations'
import React, { useEffect, useState } from 'react'

const Project = ({ id }) => {
    const [data, setData] = useState(null)
    const getData = async () => {
        const response = await houses.get(id)
        if (response && response.success === true) {
            setData(response.data);
        }
    }
    useEffect(() => {
        if (id) {
            getData()
        }
    }, [id])


    return (
        <HousePage house={data} />
    )
}

export default Project


export async function getServerSideProps({ locale, query }) {
    const id = query.id || null

    return {
        props: {
            ...(await serverSideTranslations(locale, [
                'common',
                'home',
            ])),
            id

        },
    }
}