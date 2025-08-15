import ContactUs from '@/components/home/contact'
import Features from '@/components/home/features'
import Hero from '@/components/home/hero'
import Ready from '@/components/home/ready'
import Works from '@/components/home/works'
import React from 'react'

const index = () => {
  return (
    <>
      <Hero />
      <Features />
      <Works />
      <Ready />
      <ContactUs/>
    </>
  )
}

export default index