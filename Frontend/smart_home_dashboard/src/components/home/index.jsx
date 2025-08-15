import statistics from '@/controllers/statistics'
import React, { useEffect, useState } from 'react'
import StatisticsCard from './tmp/statisticsCard'
import { useTranslation } from 'next-i18next';


const HomePage = () => {
    const { t } = useTranslation('home');

    const [statisticsData, setStatisticsData] = useState({})

    const getStatisticsData = async () => {
        const response = await statistics.getStatistics()
        if (response && response.success === true) {
            const data = response.data
            setStatisticsData(data)

        }
    }
    useEffect(() => {
        getStatisticsData()
    }, [])
    
    return (
        <div className='home'>
            <div className="row">
                <div className="col-md-4">
                    <StatisticsCard
                        color="#e74c3c"
                        img="/images/icons/house.png"
                        title="Total Houses"
                        count={statisticsData.houseCount}
                    />
                </div>
                <div className="col-md-4">
                    <StatisticsCard
                        color="#9b59b6"
                        img="/images/icons/room.png"
                        title="Total Rooms"
                        count={statisticsData.roomCount}
                    />
                </div>
                <div className="col-md-4">
                    <StatisticsCard
                        color="#3498db"
                        img="/images/icons/devices.png"
                        title="Total Devices"
                        count={statisticsData.deviceCount}
                    />
                </div>
                <div className="col-md-4">
                    <StatisticsCard
                        color="#2ecc71"
                        img="/images/icons/contactus.png"
                        title="Total Messages"
                        count={statisticsData.contactCount}
                    />
                </div>
            </div>
        </div>
    )
}

export default HomePage