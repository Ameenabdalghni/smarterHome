import React, { useCallback, useEffect, useState } from 'react';
import PageHead from '../tmp/pageHead';
import { useRouter } from 'next/router';
import Pagination from '@mui/material/Pagination';
import CountUp from 'react-countup';
import Table from './table';
import contact from '@/controllers/contact';
import { useTranslation } from 'next-i18next';

const ContactPage = () => {
    const { t } = useTranslation('home');

    const router = useRouter();

    const [refresh, setRefresh] = useState(false);
    function handleRefresh() {
        setRefresh(!refresh);
    }

    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(6);
    const [totalCount, setTotalCount] = useState(0);
    const [filterCount, setFilterCount] = useState(0);

    const [contactsList, setContactList] = useState([]);

    const getContactsData = async () => {
        const response = await contact.getList(limit, page, search);

        if (response && response.success === true) {

            const dataWithItemNumber = response.data?.contacts.map((item, index) => {
                const itemNumber = (page - 1) * limit + index + 1;
                return { ...item, itemNumber };
            });

            setContactList(dataWithItemNumber);
            setTotalCount(response.data.totalcount);
            setFilterCount(response.data.totalcount);
        }
    };

    useEffect(() => {
        getContactsData();
    }, [limit, page, search, refresh]);


    const handlePaginate = useCallback(
        (e = null) => {
            e.stopPropagation();

            const pageItem = e.target.closest('.MuiPaginationItem-root');
            const isPrev = pageItem?.getAttribute('aria-label') === 'Go to previous page';
            const isNext = pageItem?.getAttribute('aria-label') === 'Go to next page';

            let newPage;
            if (isPrev && page > 1) {
                newPage = page - 1;
            } else if (isNext && page < Math.ceil(filterCount / limit)) {
                newPage = page + 1;
            } else if (!isPrev && !isNext && !isNaN(+e.target.textContent)) {
                newPage = +e.target.textContent;
            }

            if (newPage) {
                setPage(newPage);
            }
        },
        [page, filterCount, limit]
    );

    return (
        <div>
            <PageHead pageName={t("contactus.text_631633627")} />
            <div className="container">
                <div className="row">
                    <div className="col-md-4">
                        <div className="card statisticsCard no_click">
                            <div className="card-body">
                                <img src="/images/icons/contactus.png" alt="" />
                                <div className="data">
                                    <h6><CountUp end={totalCount} /></h6>
                                    <span>{t("contactus.text_62762c645")}</span>
                                </div>
                            </div>
                        </div>
                        {/* <div className="userSearch">
                 <div className="search-bar">
                     <FaSearch className="search-icon text-muted i-Magnifi-Glass1" />
                     <input
                         type="text"
                         value={search}
                         onChange={(e) => setSearch(e.target.value)}
                         placeholder="أبحث عن مقالة..."
                     />
                 </div>
              </div> */}
                    </div>
                    <div className="col-md-8">
                        <div className="card">
                            <div className="card-body">
                                <h6 className='card-title'>{t("contactus.text_627644631")}</h6>
                                <Table onRefresh={handleRefresh} data={contactsList} loading={false} />
                                <div className="tableFooter">
                                    <div className="limit">
                                        <span>{t("contactus.short_639631636")}</span>
                                        <select onChange={(e) => setLimit(e.target.value)}>
                                            <option value={6}>6</option>
                                            <option value={15}>15</option>
                                        </select>
                                        <span>{t("contactus.text_6316336272")}</span>
                                    </div>
                                    <Pagination
                                        count={Math.ceil((filterCount || 0) / limit)}
                                        shape="rounded"
                                        onClick={handlePaginate} />

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>);

};

export default ContactPage;