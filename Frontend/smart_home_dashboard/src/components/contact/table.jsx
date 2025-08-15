import React, { useEffect, useRef, useState } from 'react';
import { MdClose } from 'react-icons/md';
import moment from 'moment';
import Loading from '../tmp/loading';
import Modal from 'react-bootstrap/Modal';;
import { useRouter } from 'next/router';
import { HiDotsHorizontal } from 'react-icons/hi';
import { LuEye } from 'react-icons/lu';
import { useTranslation } from 'next-i18next';
import Link from 'next/link';

const Table = (props) => {
    const { t } = useTranslation('home');

    const router = useRouter();
    function handleOnRefresh() {
        props.onRefresh();
    }

    const [menu, setMenu] = useState(false);

    const [show, setShow] = useState(false);

    const handleShowClose = () => {
        setShow(false);
    };

    const tableMenuRef = useRef(null);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            setTimeout(() => {
                if (tableMenuRef.current && !tableMenuRef.current.contains(event.target)) {
                    setMenu(false);
                }
            }, 100);
        };
        if (menu) {
            document.addEventListener('mousedown', handleOutsideClick);
        }

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, [menu]);

    return (
        <>
            <div className="tableView">
                <table className="table dateTable" responsive="sm">
                    <thead>
                        <tr>
                            <th style={{ width: "50px" }}>{t("contactus.table.short_645")}</th>
                            <th>{t("contactus.table.text_627644627")}</th>
                            <th>{t("contactus.table.text_631642645")}</th>
                            <th>{t("contactus.table.text_627644628")}</th>
                            <th>{t("contactus.table.text_62a627631")}</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {props.loading ?
                            <tr>
                                <td colSpan={6}>
                                    <Loading />
                                </td>
                            </tr> :


                            props.data.length ?
                                props.data.map((item, i) =>
                                    <tr key={i}>
                                        <td>{item.itemNumber}</td>
                                        <td>{item.name}</td>
                                        <td>
                                            <Link href={`tel:${item.phone}`}>
                                                {item.phone}
                                            </Link>
                                        </td>
                                        <td>
                                            <Link href={`mailto:${item.email}`}>
                                                {item.email}
                                            </Link>
                                        </td>
                                        <td>{moment(item.createdAt).format('DD/MM/YYYY')}</td>
                                        <td className="text-left">
                                            <button
                                                onClick={() => menu ? setMenu(false) : setMenu(i + 1)}
                                                className="dotsMenu">

                                                <HiDotsHorizontal />
                                            </button>
                                            {menu === i + 1 ?
                                                <div className="cardSettingsMenu " ref={tableMenuRef}>
                                                    <button onClick={() => setShow(item)}>
                                                        <LuEye />{t("contactus.table.short_639631636")}

                                                    </button>

                                                </div> :
                                                null}
                                        </td>
                                    </tr>
                                ) :

                                <tr>
                                    <td colSpan={6} className='text-center'>{t("contactus.table.text_64462720")}

                                    </td>
                                </tr>
                        }
                    </tbody>
                </table>
            </div>
            <Modal centered show={show} onHide={handleShowClose}>
                <Modal.Body>
                    <div className="modalHead">
                        <h6>{t("contactus.table.text_639631636")} {show?.name}</h6>
                        <button onClick={handleShowClose}><MdClose /></button>
                    </div>
                    <div className="modalBody">
                        <p>
                            {show?.message}
                        </p>
                    </div>
                    <div className="modalFooter">
                        <button className='bttn bttn-secondary' onClick={handleShowClose}>{t("contactus.table.text_62764463a")}</button>
                    </div>
                </Modal.Body>
            </Modal>

        </>);

};

export default Table;