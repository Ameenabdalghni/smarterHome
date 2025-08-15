import React, { useEffect, useRef, useState } from 'react';
import { MdModeEdit, MdClose, MdDeleteForever } from 'react-icons/md';
import Loading from '../tmp/loading';
import Modal from 'react-bootstrap/Modal';;
import { notify } from '../tmp/error';
import { useRouter } from 'next/router';
import { HiDotsHorizontal } from 'react-icons/hi';
import { success } from '@/config/success';
import { LuEye } from 'react-icons/lu';
import Link from 'next/link';
import houses from '@/controllers/houses';


const Table = (props) => {
    const router = useRouter();
    function handleOnRefresh() {
        props.onRefresh();
    }

    const [menu, setMenu] = useState(false);


    const [isDelete, setIsDelete] = useState(false);
    const handleDeleteClose = () => {
        setIsDelete(false);
    };
    const handleDelete = (item) => {
        setIsDelete(item);
        setMenu(false);
    };

    const handleDeleteSubmit = async () => {
        const response = await houses.delete(isDelete?._id);
        if (response && response.success === true) {
            handleOnRefresh();
            setIsDelete(false);
            success('House deleted successfully');
        } else {
            notify('There is an error');
        }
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
                            <th style={{ width: "50px" }}>#</th>
                            <th>Name</th>
                            <th>Owner</th>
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
                                            <Link href={`tel:${item.owner?._id}`}>
                                                {item.owner?.first_name} {item.owner?.last_name}
                                            </Link>
                                        </td>

                                        <td className="text-right">
                                            <button
                                                onClick={() => menu ? setMenu(false) : setMenu(i + 1)}
                                                className="dotsMenu">

                                                <HiDotsHorizontal />
                                            </button>
                                            {menu === i + 1 ?
                                                <div className="cardSettingsMenu " ref={tableMenuRef}>
                                                    <button onClick={() => router.push(`/houses/${item._id}`)}>
                                                        <LuEye /> View
                                                    </button>
                                                    {/* <button onClick={() => router.push(`/houses/new?id=${item._id}`)}>
                                                        <MdModeEdit /> Edit
                                                    </button> */}
                                                    <button onClick={() => handleDelete(item)}>
                                                        <MdDeleteForever /> Delete
                                                    </button>
                                                </div> :
                                                null}
                                        </td>
                                    </tr>
                                ) :

                                <tr>
                                    <td colSpan={6} className='text-center'>No data available</td>
                                </tr>
                        }
                    </tbody>
                </table>
            </div>
            <Modal centered show={isDelete} onHide={handleDeleteClose}>
                <Modal.Body>
                    <div className="modalHead">
                        <h6>Delete House</h6>
                        <button onClick={handleDeleteClose}><MdClose /></button>
                    </div>
                    <div className="modalBody">
                        <h5>Delete House "{isDelete?.name}"</h5>
                        <p>Are you sure you want to delete this House?</p>
                    </div>
                    <div className="modalFooter">
                        <button className="bttn bttn-danger" onClick={() => handleDeleteSubmit()}>Delete</button>
                        <button className='bttn bttn-secondary' onClick={handleDeleteClose}>Cancel</button>
                    </div>
                </Modal.Body>
            </Modal>

        </>);

};

export default Table;