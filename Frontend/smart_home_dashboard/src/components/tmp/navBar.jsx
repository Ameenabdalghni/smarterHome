import React, { useEffect, useRef, useState } from 'react'
import Cookies from "js-cookie";
import { useRouter } from 'next/router'
import { AiOutlineSearch } from 'react-icons/ai'
import { BiLogIn } from 'react-icons/bi'

import { MobileView } from 'react-device-detect';
import { useLinks } from '@/context/router'
import { useTranslation } from 'next-i18next';


const NavBar = () => {
    const { t } = useTranslation('home');

    const [show, setShow] = useState(false)
    const [user, setUser] = useState(null)
    const router = useRouter()
    const handleLogOut = () => {
        sessionStorage.removeItem("smh-admin:token");
        sessionStorage.removeItem("isAuthed");
        router.push('/login')
    }
    const userData = Cookies.get('user')


    useEffect(() => {
        if (userData) {
            setUser(JSON.parse(userData))
        }
    }, [userData])



    const { links } = useLinks()
    const [search, setSearch] = useState('')

    const filteredData = links?.filter(item => {
        const labelWithoutPrefix = item.label.replace(/^ال(?![أإ])/, '');
        return labelWithoutPrefix.toLowerCase().includes(search?.toLowerCase());
    });

    const userMenuRef = useRef(null);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            setTimeout(() => {
                if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                    setShow(false);
                }
            }, 100);
        };

        if (show) {
            document.addEventListener('mousedown', handleOutsideClick);
        }

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, [show]);

    const handleUserContentClick = () => {
        if (show) {
            setShow(false);
        } else {
            setShow(true);
        }
    };

    return (
        <div className='navBar'>
            <div className="searchView">
                <div className="search">
                    <input value={search} onChange={(e) => setSearch(e.target.value)} type="text" placeholder={t('header.search')} />
                    <AiOutlineSearch />
                </div>
                {search?.length ?

                    <div className="searchMenu">
                        {filteredData.map((item, i) => (
                            <div className="searchItem" key={i}>
                                <a href={item.href}></a>
                                {item.icon}
                                <span>{item.label}</span>
                            </div>
                        ))}
                    </div>
                    : null}
            </div>
            <div className="navData">
                {/* {isMobile && */}
                <div className="navMobileSearch">
                    <button className='searchBtn'><AiOutlineSearch /></button>
                </div>
                {/* } */}
                <div className="user">
                    <div className="userContent" onClick={handleUserContentClick}>
                        <img src="/images/users/man.png" alt="logo" />
                        <div className="userData">
                            <h6>{t('header.admin')}</h6>
                        </div>
                    </div>
                    {show &&
                        <div className={`userMenu`} ref={userMenuRef}>
                            <MobileView>
                                <h6>{t('header.admin')}</h6>
                            </MobileView>
                            <button onClick={() => handleLogOut()}><BiLogIn /> {t('header.logout')}</button>
                        </div>
                    }
                </div>
            </div>

        </div>
    )
}

export default NavBar