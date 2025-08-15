import React from 'react'
import CountUp from 'react-countup';

const StatisticsCard = ({ img, title, count ,color}) => {
    return (
        <div className="card statisticsCard" style={{borderTopColor:color}}>
            <div className="card-body">
                <img src={img} alt="" />
                <div className="data">
                    <h6><CountUp end={count || 0} /></h6>
                    <span>{title}</span>
                </div>
            </div>
        </div>
    )
}

export default StatisticsCard