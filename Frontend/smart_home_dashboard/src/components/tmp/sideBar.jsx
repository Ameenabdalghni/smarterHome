import React, { useState } from 'react'
import ActiveLink from './activeLink'
import { FiMenu } from 'react-icons/fi'
import Link from 'next/link'
import { useLinks } from '@/context/router'

const SideBar = () => {
    const { links } = useLinks();

    const [active, setActive] = useState(0)

    return (
        <>
            <div className={`sideBar ${active && 'open'}`}>
                <div className="logo">
                    <Link href="/">
                        <img src="/logo.png" alt="logo" />
                    </Link>
                </div>
                <div className="navTabs">
                    {links.map((item, i) => (
                        <ActiveLink href={item.href} key={i}>
                            <div className="tab">
                                {item.icon}
                                <h6>{item.label}</h6>
                            </div>
                        </ActiveLink>
                    ))}
                </div>
            </div>
            <button className='sideBarBtn' onClick={() => setActive(!active)}><FiMenu /></button>
            {active ?
                <div className="sideBarOverlay" onClick={() => setActive(false)}></div>
                : null}
        </>
    )
}

export default SideBar