import React from 'react'

const PageLoading = ({ full }) => {
    return (
        <div className={`pageLoading ${full ? 'full' : ''}`}>
            <img src="/logo.png" alt="" />
        </div>
    )
}

export default PageLoading