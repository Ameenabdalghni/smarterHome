import React from 'react';
import PageHead from '../tmp/pageHead';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import Link from 'next/link';

const ProjectPage = ({ user }) => {
    const { t } = useTranslation('home');
    const router = useRouter();

    const {
        _id,
        first_name,
        last_name,
        phone,
        email
    } = user || {};


    const fullName = `${first_name || ''} ${last_name || ''}`;

    return (
        <div>
            <PageHead parent="Users" parentHref="/users" pageName={fullName} button="Edit" onClick={() => router.push(`/users/new?id=${_id}`)} />
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-8 col-md-12">
                        <div className="card view">
                            <div className="card-body">
                                <h6>User Information</h6>
                                <div className="data">
                                    <div className="row">
                                        <div className="col-md-6 ">
                                            <div className="item">
                                                <h6>Name</h6>
                                                <span>{fullName}</span>
                                            </div>
                                        </div>
                                        <div className="col-md-6 ">
                                            <div className="item">
                                                <h6>Phone</h6>
                                                <span>
                                                    <Link href={`tel:${phone}`}>
                                                        {phone}
                                                    </Link>
                                                </span>
                                            </div>
                                        </div>
                                        <div className="col-md-6 ">
                                            <div className="item">
                                                <h6>Email</h6>
                                                <span>
                                                    <Link href={`mailto:${email}`}>
                                                        {email}
                                                    </Link>
                                                </span>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>);

};

export default ProjectPage;