import React from 'react'
import Lottie from "lottie-react";
import loadingLottie from "./loading.json";

const Loading = () => {
    return (
        <div style={{width:"230px",margin:"auto"}}>
            <Lottie style={{ width: 230, height: 230 }} animationData={loadingLottie} />
        </div>
    )
}

export default Loading