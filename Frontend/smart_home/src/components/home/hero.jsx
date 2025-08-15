import React from 'react'
import { Link } from 'react-scroll'

const Hero = () => {

  return (
    <div className='hero'>
      <div className="container">
        <div className="row align-items-center justify-content-between">
          <div className="col-md-6">
            <div className="content">
              <h1>
                Smart Living <span>Made Simple</span>
              </h1>
              <p>Transform your home into an intelligent ecosystem. Create, customize, and control your living space with our intuitive smart home management system.</p>
              {/* <div className="buttons">
                <button className='bttn bttn_primary'>
                  Get Started
                </button>
                <button className='bttn bttn_outline'>
                  Learn More
                </button>
              </div> */}
            </div>
          </div>
          <div className="col-md-5">
            <div className="imgView">
              <img src="/images/hero.jpg" alt="" />
            </div>
          </div>
        </div>
      </div>
      <div className="middle">
        <Link to="aboutSec">
          <span className="mouse">
          </span>
        </Link>
      </div>
    </div>
  )
}

export default Hero