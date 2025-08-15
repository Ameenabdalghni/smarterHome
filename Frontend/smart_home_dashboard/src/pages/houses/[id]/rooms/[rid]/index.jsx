import RoomPage from '@/components/houses/room'
import houses from '@/controllers/houses'
import { serverSideTranslations } from 'next-i18next/serverSideTranslations'
import React, { useEffect, useState } from 'react'

const index = ({ id }) => {
  const [data, setData] = useState(null)
  const getData = async () => {
    const response = await houses.getRoom(id)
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
    <RoomPage room={data} />
  )
}

export default index

export async function getServerSideProps({ locale, query }) {
  const id = query.rid || null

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