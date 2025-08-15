import React from 'react';
import PageHead from '../tmp/pageHead';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import Link from 'next/link';
import UptimeTimer from './assets/uptimeTimer';
import moment from 'moment';

const RoomPage = ({ room }) => {
  const { t } = useTranslation('home');
  const router = useRouter();

  const {
    _id,
    name,
    owner,
    house,
    devices = []
  } = room || {};

  const { _id: ownerId, first_name, last_name } = owner || {};
//comit
  const fullName = `${first_name || ''} ${last_name || ''}`;
  return (
    <div>
      <PageHead parent="Houses" parentHref={`/houses/${house}`} pageName={name} />
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8 col-md-12">
            <div className="card view">
              <div className="card-body">
                <h6>Room Information</h6>
                <div className="data">
                  <div className="row">
                    <div className="col-md-6 ">
                      <div className="item">
                        <h6>Name</h6>
                        <span>{name}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card view mt-4">
              <div className="card-body">
                <h6>Devices</h6>
                <div className="data">
                  <table className="table">
                    <thead>
                      <tr>
                        <th scope="col">#</th>
                        <th scope="col">Name</th>
                        <th scope="col">status</th>
                        <th scope="col">temperature</th>
                        <th scope="col"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {devices.map((room, index) => (
                        <tr key={room._id}>
                          <th scope="row">{index + 1}</th>
                          <td>
                            {room.name}
                          </td>
                          <td>
                            <span className={`badge badge-${room.status == 'on' ? 'success' : 'danger'}`}>
                              {room.status === 'on' ?
                                'on'
                                :
                                'off'
                              }
                            </span>
                          </td>
                          <td>
                            <span>
                              {room.temperature} °C
                            </span>
                          </td>
                          <td>
                            {room.status == 'on' ?
                              <UptimeTimer lastTurnOn={room.last_turn_on} />
                              :
                              <p className='uptime last'>Last Turn On: {moment(room.last_turn_off).format('DD/MM/YYYY h:mm A')}</p>
                            }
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

export default RoomPage;