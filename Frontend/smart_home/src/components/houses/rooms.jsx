import houses from '@/controllers/houses'
import { useRouter } from 'next/router'
import React, { use, useEffect, useState } from 'react'
import { LuChevronLeft, LuChevronRight, LuPlus, LuSquarePen, LuTrash2, LuUser, LuPower, LuPowerOff } from 'react-icons/lu'
import { notify, Success } from '../tmp/error'
import { Modal } from 'react-bootstrap'
import { MdClose } from 'react-icons/md'
import { PulseLoader } from 'react-spinners'
import Skeleton from 'react-loading-skeleton'
import users from '@/controllers/users'
import SelectView from '../tmp/select'
import Pagination from '@mui/material/Pagination';
import HistoryChart from './assets/historyChart'

const RoomsPage = ({ data, onRefresh, loading }) => {
  const {
    house,
    // history = []
  } = data || {}

  const history = [
    {
      _id: "683652026ff3efb9c07d6aaf",
      house: "681fa18a4da52ebda4e8f2e5",
      date: "2025-05-28T00:00:00.000Z",
      total_devices: 1,
      total_usage: 0,
      total_kw: 20,
    },
    {
      _id: "683500816ff3efb9c07d6aa8",
      house: "681fa18a4da52ebda4e8f2e5",
      date: "2025-05-27T00:00:00.000Z",
      total_devices: 1,
      total_usage: 0,
      total_kw: 20,
    },
    {
      _id: "683076002aa1a2465a773400",
      house: "681fa18a4da52ebda4e8f2e5",
      date: "2025-05-22T21:00:00.000Z",
      total_devices: 1,
      total_usage: 0,
      total_kw: 20,
    },
    {
      _id: "6830763c2aa1a2465a77340d",
      house: "681fa18a4da52ebda4e8f2e5",
      date: "2025-05-22T21:00:00.000Z",
      total_devices: 1,
      total_usage: 0,
      total_kw: 20,
    }
  ]

  const { id, name: houseName, rooms: roomsList = [], access: accessList = [], owner } = house || {}

  const router = useRouter()

  const goBack = () => {
    router.push('/houses')
  }

  const [show, setShow] = useState(false);
  const [name, setName] = useState('')
  const [uploading, setUploading] = useState(false)
  const [bulkOperationLoading, setBulkOperationLoading] = useState(false);

  const handleShowClose = () => {
    setShow(false);
  }
  const handleShow = () => {
    setShow(true);
  }

  const handleCreateSubmit = async () => {
    if (!name) {
      notify('Please enter room name')
      return
    }
    const data = {
      name,
      houseId: id
    }
    setUploading(true)
    const response = await houses.createRoom(data)
    if (response && response.success) {
      setName('')
      handleShowClose()
      setUploading(false)
      onRefresh()
      Success('Room created successfully')
    } else {
      notify('There is an error')
      setUploading(false)
    }
  }

  const LoadingRender = () => {
    return (
      <>
        <div className="col-md-3">
          <Skeleton height={80} className='mb-4' />
        </div>
        <div className="col-md-3">
          <Skeleton height={80} className='mb-4' />
        </div>
        <div className="col-md-3">
          <Skeleton height={80} className='mb-4' />
        </div>
        <div className="col-md-3">
          <Skeleton height={80} className='mb-4' />
        </div>
      </>
    )
  }

  const [edit, setEdit] = useState(false)
  const [editName, setEditName] = useState('')

  const handleEditShow = () => {
    setEdit(true)
    setEditName(houseName)
  }
  const handleEditClose = () => {
    setEdit(false)
    setEditName('')
  }

  const handleEditSubmit = async () => {
    if (!editName) {
      notify('Please enter room name')
      return
    }
    const data = {
      name: editName,
    }
    setUploading(true)
    const response = await houses.edit(id, data)
    if (response && response.success) {
      handleEditClose()
      setUploading(false)
      onRefresh()
      Success('House updated successfully')
    } else {
      notify('There is an error')
      setUploading(false)
    }
  }



  const [isDelete, setIsDelete] = useState(false);
  const handleDeleteClose = () => {
    setIsDelete(false);
  };

  const handleDeleteShow = () => {
    setIsDelete(true);
  };

  const handleDelete = (item) => {
    setIsDelete(item);
    setMenu(false);
  };

  const handleDeleteSubmit = async () => {
    const response = await houses.delete(id);
    if (response && response.success === true) {

      setIsDelete(false);
      Success('House deleted successfully');
      router.push('/houses');
    } else {
      notify('There is an error');
    }
  };

  const [grantAccess, setGrantAccess] = useState(false)
  const handleGrantAccessClose = () => {
    setGrantAccess(false);
  };
  const handleGrantAccessShow = () => {
    setGrantAccess(true);
  };
  const [usersList, setUsersList] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const getUsers = async () => {
    const response = await users.getList(1000, 1)
    if (response && response.success === true) {
      const formattedUsers = response.data
        .filter(user => user._id !== owner?._id)
        .map(user => ({
          value: user._id,
          label: `${user.first_name} ${user.last_name}`,
        }));

      setUsersList(formattedUsers);
    } else {
      notify('There is an error')
    }

  }

  useEffect(() => {
    getUsers()
  }, [owner])

  const handleGrantAccessSubmit = async () => {
    if (!selectedUser) {
      notify('Please select user')
      return
    }
    const data = {
      userId: selectedUser.value,
      houseId: id
    }
    setUploading(true)
    const response = await houses.grantAccess(data)
    if (response && response.success) {
      handleGrantAccessClose()
      setUploading(false)
      onRefresh()
      Success('Access granted successfully')
    } else {
      notify('There is an error')
      setUploading(false)
    }
  }

  const handleRemoveAccess = async (userId) => {
    const response = await houses.removeAccess({ houseId: id, userId });
    if (response && response.success) {
      onRefresh();
      Success('Access removed successfully');
    } else {
      notify('There is an error');
    }
  };

  // Global device control functions for house
  const handleTurnAllOn = async () => {
    setBulkOperationLoading(true);
    const response = await houses.toggleAllDevicesInHouse(id, 'on');
    setBulkOperationLoading(false);
    
    if (response && response.success) {
      onRefresh();
      Success(`All ${response.data.devicesUpdated} devices in ${response.data.roomsAffected} rooms turned on successfully`);
    } else {
      notify(response?.message || 'There is an error');
    }
  };

  const handleTurnAllOff = async () => {
    setBulkOperationLoading(true);
    const response = await houses.toggleAllDevicesInHouse(id, 'off');
    setBulkOperationLoading(false);
    
    if (response && response.success) {
      onRefresh();
      Success(`All ${response.data.devicesUpdated} devices in ${response.data.roomsAffected} rooms turned off successfully`);
    } else {
      notify(response?.message || 'There is an error');
    }
  };


  return (
    <div className='page'>
      <div className="container">
        <div className="pageHead">
          <h1>
            <button onClick={goBack}>
              <LuChevronLeft />
            </button>
            {loading ?
              <Skeleton width={200} />
              :
              <>
                {houseName} Rooms
              </>
            }
          </h1>
          <div className="pageHeadActions">
            <div className="globalControls">
              <button 
                className='bttn bttn_success' 
                onClick={handleTurnAllOn}
                disabled={bulkOperationLoading}
              >
                {bulkOperationLoading ? <PulseLoader color="#fff" size={8} /> : <LuPower />}
                Turn All Devices On
              </button>
              <button 
                className='bttn bttn_danger' 
                onClick={handleTurnAllOff}
                disabled={bulkOperationLoading}
              >
                {bulkOperationLoading ? <PulseLoader color="#fff" size={8} /> : <LuPowerOff />}
                Turn All Devices Off
              </button>
            </div>
            <button className='bttn bttn_primary' onClick={handleShow}>
              <LuPlus />
              Add New Room
            </button>
          </div>
        </div>
        <div className="pageContent">
          {!loading && roomsList.length === 0 ?
            <div className="emptyView">
              <div className="empty">
                <img src="/images/icons/empty.png" alt="" />
                <h6>No Rooms Found</h6>
                <p>Click the button above to add a new room in this house.</p>
              </div>
            </div>
            :
            <div className="row">
              {loading ?
                <LoadingRender />
                :
                roomsList.map((item, index) => (
                  <div className="col-md-3" key={index}>
                    <div className="houseCard">
                      <h6>{item.name}</h6>
                      <div className="goBtn">
                        <button className='bttn bttn_primary' onClick={() => router.push(`/houses/${id}/rooms/${item.id}`)}>
                          <LuChevronRight />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          }

          <HistoryChart history={history} />

          <div className="pageFoot">
            <hr />
            <div className="actionsButtons">
              <button className='bttn bttn_outline' onClick={handleEditShow}>
                <LuSquarePen />
                Edit
              </button>
              <button className='bttn bttn_outline' onClick={handleGrantAccessShow}>
                <LuUser />
                Grant Access
              </button>
              <button className='bttn bttn_danger' onClick={handleDeleteShow}>
                <LuTrash2 />
                Delete
              </button>
            </div>
            <hr />
            {/* // show access list */}
            {loading ?
              <Skeleton height={100} />
              :
              <div className="accessList">
                <h6>Access List</h6>
                <table className='table dateTable'>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accessList.map((item, index) => (
                      <tr key={index}>
                        <td>{item.first_name} {item.last_name}</td>
                        <td>{item.phone}</td>
                        <td>{item.email}</td>
                        <td>
                          <button
                            className="bttn bttn_danger btn-sm"
                            onClick={() => handleRemoveAccess(item._id)}
                            title="Remove Access"
                          >
                            <LuTrash2 />
                          </button>
                          {/* Optionally: Add edit button here */}
                          {/* <button className="bttn bttn_primary btn-sm" onClick={() => handleEditAccess(item)}>
              <LuSquarePen />
            </button> */}
                        </td>
                      </tr>
                    ))}
                    {accessList.length === 0 &&
                      <tr>
                        <td colSpan={4} className='text-center'>No Access List Found</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>

            }
          </div>

        </div>
      </div>
      <Modal centered show={show} onHide={handleShowClose}>
        <Modal.Body>
          <div className="modalHead">
            <h6>New Room in {houseName}</h6>
            <button onClick={handleShowClose}><MdClose /></button>
          </div>
          <div className="modalBody formModal">
            <div className="inputBox">
              <label htmlFor="name">Room Name</label>
              <input type="text" id="name" placeholder="Room Name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          </div>
          <div className="modalFooter">
            <button disabled={uploading} className="bttn bttn_primary" onClick={() => handleCreateSubmit()}>
              {uploading &&
                <PulseLoader color={"#fff"} size={4} />
              }
              Submit
            </button>
            <button className='bttn bttn_gray' onClick={handleShowClose}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal centered show={edit} onHide={handleEditClose}>
        <Modal.Body>
          <div className="modalHead">
            <h6>Edit House</h6>
            <button onClick={handleEditClose}><MdClose /></button>
          </div>
          <div className="modalBody formModal">
            <div className="inputBox">
              <label htmlFor="name">House Name</label>
              <input type="text" id="name" placeholder="House Name" value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
          </div>
          <div className="modalFooter">
            <button disabled={uploading} className="bttn bttn_primary" onClick={() => handleEditSubmit()}>
              {uploading &&
                <PulseLoader color={"#fff"} size={4} />
              }
              Submit
            </button>
            <button className='bttn bttn_gray' onClick={handleEditClose}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal centered show={isDelete} onHide={handleDeleteClose}>
        <Modal.Body>
          <div className="modalHead">
            <h6>Delete House</h6>
            <button onClick={handleDeleteClose}><MdClose /></button>
          </div>
          <div className="modalBody">
            <h5>Delete House "{houseName}"</h5>
            <p>Are you sure you want to delete this House and all its rooms?</p>
          </div>
          <div className="modalFooter">
            <button className="bttn bttn_danger" onClick={() => handleDeleteSubmit()}>Delete</button>
            <button className='bttn bttn_gray' onClick={handleDeleteClose}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal centered show={grantAccess} onHide={handleGrantAccessClose}>
        <Modal.Body>
          <div className="modalHead">
            <h6>Grant Access to {houseName}</h6>
            <button onClick={handleGrantAccessClose}><MdClose /></button>
          </div>
          <div className="modalBody formModal">
            <div className="inputBox">
              <label htmlFor="name">Select User</label>
              <SelectView
                options={usersList}
                value={selectedUser}
                onChange={(option) => setSelectedUser(option)}
                placeholder="Select User"
              />
            </div>
          </div>
          <div className="modalFooter">
            <button disabled={uploading} className="bttn bttn_primary" onClick={() => handleGrantAccessSubmit()}>
              {uploading &&
                <PulseLoader color={"#fff"} size={4} />
              }
              Submit
            </button>
            <button className='bttn bttn_gray' onClick={handleGrantAccessClose}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  )
}

export default RoomsPage