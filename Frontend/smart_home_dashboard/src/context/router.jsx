import { useTranslation } from 'next-i18next';
import React, { createContext, useContext } from 'react';
import { LuHome, LuMessageSquare, LuUsers } from 'react-icons/lu'
const RouterContext = createContext();

export const RouterProvider = ({ children }) => {
    const { t } = useTranslation('home');

    const links = [
        { href: '/', label: 'Statistics', icon: <LuHome /> },
        { href: '/users', label: 'users', icon: <LuUsers /> },
        { href: '/houses', label: 'Houses', icon: <LuHome /> },
        { href: '/contact', label: 'Messages', icon: <LuMessageSquare /> },
    ]
    return (
        <RouterContext.Provider value={{ links }}>
            {children}
        </RouterContext.Provider>
    );
};

export const useLinks = () => {
    return useContext(RouterContext);
};