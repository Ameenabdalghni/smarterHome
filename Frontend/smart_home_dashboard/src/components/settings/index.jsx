import React, { useState } from 'react'
import PageHead from '../tmp/pageHead'
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import PageLoading from '../tmp/pageLoading';
import SelectView from '../tmp/select';

const SettingsPage = () => {
    const { t } = useTranslation('home');
    const { locale, push, pathname, asPath } = useRouter();


    const [loading, setLoading] = useState(false);
    const langs = [
        { label: 'English', value: 'en' },
        { label: 'عربي', value: 'ar' },
        { label: 'עִברִית', value: 'he' },
    ]
    const currentLang = langs.find((lang) => lang.value === locale);
    const handleChangeLanguage = (lang) => {
        setLoading(true);

        push(pathname, asPath, { locale: lang.value });
        setTimeout(() => {
            setLoading(false);

        }, 1000);
    };


    return (
        <div>
            <PageHead pageName={t('settings.title')} />
            <div className="container">
                {loading && (<PageLoading full />)}

                <div className="row">
                    <div className="col-md-6">
                        <div className="card">
                            <div className="card-body">
                                <h6 className='card-title'>{t('settings.language')}</h6>
                                <SelectView
                                    options={langs}
                                    value={currentLang}
                                    onChange={handleChangeLanguage}
                                />
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div >
    )
}

export default SettingsPage