import React from 'react'

const Works = () => {
  const steps = [
    {
      title: "Create Account",
      desc: "Sign up and create your personal profile in just a few minutes."
    },
    {
      title: "Add Your Home",
      desc: "Create a virtual representation of your home and add rooms."
    },
    {
      title: "Connect Devices",
      desc: "Pair your smart devices with our system using the simple wizard."
    },
    {
      title: "Enjoy Control",
      desc: "Start managing your smart home from anywhere, anytime."
    },
  ]
  return (
    <div className='works section' name="works">
      <div className="container">
        <div className="title">
          <h2>How It Works</h2>
          <p>Getting started with our smart home system is simple and straightforward.</p>
        </div>
        <div className="items">
          <div className="row">
            {steps.map((step, index) => (
              <div className="col-lg-3 col-md-6 col-sm-12" key={index}>
                <div className="item">
                  <div className="number">
                    <span>{index + 1}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Works