import React, { useCallback, useEffect, useState } from 'react';
import PageHead from '../tmp/pageHead';
import { useRouter } from 'next/router';
import Pagination from '@mui/material/Pagination';
import CountUp from 'react-countup';
import Table from './table';
import projects from '@/controllers/projects';
import { useTranslation } from 'next-i18next';
import users from '@/controllers/users';

const UsersPage = () => {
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

    const [list, setList] = useState([]);

    const getData = async () => {
        const response = await users.getList(limit, page, search);
        if (response && response.success === true) {


            const dataWithItemNumber = response.data?.map((item, index) => {
                const itemNumber = (page - 1) * limit + index + 1;
                return { ...item, itemNumber };
            });

            setList(dataWithItemNumber);
            setTotalCount(response.data.totalcount);
            setFilterCount(response.data.totalcount);
        }
    };

    useEffect(() => {
        getData();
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
            <PageHead pageName="users" />
            <div className="container">
                <div className="row">
                    <div className="col-md-4">
                        <div className="card statisticsCard no_click">
                            <div className="card-body">
                                <img src="/images/icons/users.png" alt="" />
                                <div className="data">
                                    <h6><CountUp end={totalCount} /></h6>
                                    <span>Total Users</span>
                                </div>
                            </div>
                        </div>

                    </div>
                    <div className="col-md-8">
                        <div className="card">
                            <div className="card-body">
                                <h6 className='card-title'>Users</h6>
                                <Table onRefresh={handleRefresh} data={list} loading={false} />
                                <div className="tableFooter">
                                    <div className="limit">
                                        <span>{t("projects.short_639631636")}</span>
                                        <select onChange={(e) => setLimit(e.target.value)}>
                                            <option value={6}>6</option>
                                            <option value={15}>15</option>
                                        </select>
                                        <span>User</span>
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

export default UsersPage;