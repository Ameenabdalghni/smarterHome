import RoomsPage from '@/components/houses/rooms'
import houses from '@/controllers/houses'
import React, { useEffect, useState } from 'react'

const index = ({ id }) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refresh, setRefresh] = useState(false)
  const handleRefresh = () => {
    setRefresh(!refresh)
  }

  const getData = async () => {
    setLoading(true)
    const response = await houses.get(id)
    if (response && response.success) {
      setData(response.data)
      setLoading(false)
    }

  }

  useEffect(() => {
    if (id) {
      getData()
    }
  }, [id, refresh])

  return (
    <RoomsPage data={data} loading={loading} onRefresh={handleRefresh} />
  )
}

export default index


export async function getServerSideProps({ locale, query }) {
  const id = query.id || null

  return {
    props: {
      // ...(await serverSideTranslations(locale, [
      //   'common',
      //   'home',
      // ])),
      id

    },
  }
}