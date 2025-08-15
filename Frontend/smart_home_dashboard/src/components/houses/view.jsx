import React from 'react';
import PageHead from '../tmp/pageHead';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import Link from 'next/link';

const HousePage = ({ house }) => {
    const { t } = useTranslation('home');
    const router = useRouter();

    const {
        _id,
        name,
        owner,
        rooms = []
    } = house || {};

    const { _id: ownerId, first_name, last_name } = owner || {};

    const fullName = `${first_name || ''} ${last_name || ''}`;
    return (
        <div>
            <PageHead parent="Houses" parentHref="/houses" pageName={name} />
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-8 col-md-12">
                        <div className="card view">
                            <div className="card-body">
                                <h6>House Information</h6>
                                <div className="data">
                                    <div className="row">
                                        <div className="col-md-6 ">
                                            <div className="item">
                                                <h6>Name</h6>
                                                <span>{name}</span>
                                            </div>
                                        </div>
                                        <div className="col-md-6 ">
                                            <div className="item">
                                                <h6>Owner</h6>
                                                <span>
                                                    <Link href={`/users/${ownerId}`}>
                                                        {fullName}
                                                    </Link>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="card view mt-4">
                            <div className="card-body">
                                <h6>Rooms</h6>
                                <div className="data">
                                    <table className="table">
                                        <thead>
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">Name</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {rooms.map((room, index) => (
                                                <tr key={room._id}>
                                                    <th scope="row">{index + 1}</th>
                                                    <td>
                                                        <Link href={`/houses/${_id}/rooms/${room._id}`}>
                                                            {room.name}
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>


                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>);

};

export default HousePage;