import DevicesPage from '@/components/houses/devices'
import houses from '@/controllers/houses'
import React, { useEffect, useState } from 'react'

const rooms = ({ id }) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refresh, setRefresh] = useState(false)
  const handleRefresh = () => {
    setRefresh(!refresh)
  }

  const getData = async () => {
    const response = await houses.getRoom(id)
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
    <DevicesPage data={data} loading={loading} onRefresh={handleRefresh} />
  )
}

export default rooms

export async function getServerSideProps({ locale, query }) {
  const id = query.rid || null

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