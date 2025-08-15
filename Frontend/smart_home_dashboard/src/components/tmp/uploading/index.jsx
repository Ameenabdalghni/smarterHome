import React from 'react'
import { PulseLoader } from 'react-spinners'

const Uploading = () => {
    return (
        <div className='uploading'>
            <PulseLoader color='#fff' size={13} />
        </div>
    )
}

export default Uploading