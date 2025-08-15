import { useTranslation } from 'next-i18next';
import Link from 'next/link'
import React from 'react'

const PageHead = ({ pageName, button, onClick, parentHref, parent }) => {
    const { t } = useTranslation('home');

    return (
        <div className="breadcrumb" >
            <div className="flex">
                <h1 className="ml-2">Smart Home</h1>
                {parent &&
                    <Link href={`${parentHref}`}>{parent}</Link>
                }
                <span dangerouslySetInnerHTML={{ __html: pageName }}></span>
            </div>
            {button &&
                <button className='bttn bttn-primary' onClick={onClick}>{button}</button>
            }
        </div>
    )
}

export default PageHead