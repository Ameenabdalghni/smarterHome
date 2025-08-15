import React from 'react'
import { FaDesktop, FaDoorOpen, FaHome } from 'react-icons/fa'
import { TbDeviceDesktopFilled } from 'react-icons/tb'
const Features = () => {
  const features = [
    {
      icon: <FaHome />,
      title: "House Management",
      desc: "Create and customize your virtual home to match your real-world living space. Add multiple properties with ease.",
    },
    {
      icon: <FaDoorOpen />,
      title: "Room Control",
      desc: "Add rooms to your virtual home and manage them individually. Customize settings for each space based on your preferences.",
    },
    {
      icon: <TbDeviceDesktopFilled />,
      title: "Device Integration",
      desc: "Connect and control all your smart devices from a single dashboard. Compatible with most major smart home brands.",
    },
  ]
  return (
    <div className='features section' name="features">
      <div className='container'>
        <div className="title">
          <h2>Powerful Features</h2>
          <p>Our smart home system puts complete control at your fingertips with an intuitive interface and powerful capabilities.</p>
        </div>
        <div className="items">
          <div className="row">
            {features.map((feature, index) => (
              <div className="col-lg-4 col-md-6 col-sm-12" key={index}>
                <div className="item">
                  <div className="icon">
                    {feature.icon}
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Features