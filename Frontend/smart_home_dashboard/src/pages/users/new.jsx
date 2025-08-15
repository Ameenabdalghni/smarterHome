import NewProjectPage from '@/components/users/new'
import users from '@/controllers/users'
import { serverSideTranslations } from 'next-i18next/serverSideTranslations'
import React, { useEffect, useState } from 'react'

const NewProject = ({ id }) => {
    const [data, setData] = useState(null)
    const getData = async () => {
        const response = await users.get(id)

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
        <NewProjectPage user={data} />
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