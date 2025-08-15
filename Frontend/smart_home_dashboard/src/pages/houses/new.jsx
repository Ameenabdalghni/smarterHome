import NewHousePage from '@/components/houses/new'
import houses from '@/controllers/houses'
import { serverSideTranslations } from 'next-i18next/serverSideTranslations'
import React, { useEffect, useState } from 'react'

const NewProject = ({ id }) => {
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
        <NewHousePage house={data} />
    )
}

export default NewProject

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