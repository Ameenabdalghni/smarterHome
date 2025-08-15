import houses from '@/controllers/houses'
import { useRouter } from 'next/router'
import React, { useState, useRef } from 'react'
import { LuChevronLeft, LuChevronRight, LuMousePointerClick, LuPlug, LuPlus, LuSquarePen, LuTrash2, LuCamera, LuX, LuPower, LuPowerOff } from 'react-icons/lu'
import { notify, Success } from '../tmp/error'
import { Modal } from 'react-bootstrap'
import { MdClose, MdCompareArrows } from 'react-icons/md'
import { PulseLoader } from 'react-spinners'
import Skeleton from 'react-loading-skeleton'
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import UptimeTimer from './assets/uptimeTimer'
import moment from 'moment'
import Pagination from '@mui/material/Pagination';
import TemperatureChart from './assets/temperatureChart'
import UsageChart from './assets/usageChart'
import { calcUptimeInSeconds, calcEnergyUsedKWhNumber, calcTotalCostNumber } from './assets/energyCalculations'
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { LuClock } from 'react-icons/lu';

dayjs.extend(duration);
const DevicesPage = ({ data, onRefresh, loading }) => {
  const { price_per_kwh, room } = data || {}
  const { id, _id, house, name: roomName, devices: devicesList = [] } = room || {}
  const router = useRouter()
  const renderTooltip = (props) => (
    <Tooltip id="button-tooltip" {...props}>
      {props.text}
    </Tooltip>
  );

  const goBack = () => {
    router.push(`/houses/${house}`);
  }


  const [show, setShow] = useState(false);
  const [name, setName] = useState('')
  const [kw, setKw] = useState('')
  const [code, setCode] = useState('')
  const [status, setStatus] = useState(true)
  const [temperature, setTemperature] = useState('')

  // Photo capture states
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showAnalysisModal, setShowAnalysisModal] = useState(false)
  const [analyzedKw, setAnalyzedKw] = useState(null)
  const fileInputRef = useRef(null)

  const [uploading, setUploading] = useState(false)
  const [schedModal, setSchedModal] = useState(false);
  const [schedDevice, setSchedDevice] = useState(null);
  const [startTime, setStartTime] = useState('');   // "07:30"
  const [endTime, setEndTime] = useState('');
  const [bulkOperationLoading, setBulkOperationLoading] = useState(false);
  
  const handleShowClose = () => {
    setShow(false);
    setName('')
    setKw('')
    setCode('')
    setStatus('')
    setTemperature('')
    setPhotoFile(null)
    setPhotoPreview(null)
    setAnalyzedKw(null)
    setShowAnalysisModal(false)
  }
  
  const handleShow = () => {
    setShow(true);
  }

  // Photo functions
  const handlePhotoSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setPhotoFile(file);
        const objectUrl = URL.createObjectURL(file);
        setPhotoPreview(objectUrl);
      } else {
        notify('Please select an image file');
      }
    }
  };

  const removePhoto = () => {
    setPhotoFile(null);
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
      setPhotoPreview(null);
    }
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Cleanup function to revoke object URLs when component unmounts
  React.useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const handleCreateSubmit = async () => {
    if (!name) {
      notify('Please enter device name');
      return;
    }
    if (!code) {
      notify('Please enter code');
      return;
    }
    if (!kw && !photoFile) {
      notify('Please enter KW or take a photo of the device');
      return;
    }

    // If photo is provided but no KW, analyze the photo first
    if (photoFile && !kw) {
      await analyzePhoto();
      return;
    }

    // Otherwise, create the device directly
    await createDevice();
  };

  const analyzePhoto = async () => {
    setIsAnalyzing(true);
    try {
      const data = {
        name,
        code,
        status: status ? 'on' : 'off',
        room: id,
      };

      const response = await houses.analyzeDevicePhoto(data, photoFile);
      setIsAnalyzing(false);
      console.log("response", response);

      if (response && response.success) {
        setAnalyzedKw(response.data.estimatedKw);
        setShowAnalysisModal(true);
      } else {
        // If AI analysis fails, show modal with default value for manual entry
        // setAnalyzedKw(0);
        setShowAnalysisModal(true);
        notify('AI could not determine power consumption. Please enter KW manually.');
      }
    } catch (error) {
      setIsAnalyzing(false);
      // If error occurs, show modal with default value for manual entry
      // setAnalyzedKw(0);
      setShowAnalysisModal(true);
      notify('Error analyzing photo. Please enter KW manually.');
    }
  };

  const createDevice = async () => {
    setUploading(true);
    const data = {
      name,
      kw: kw || analyzedKw,
      code,
      status: status ? 'on' : 'off',
      room: id,
    };

    const response = await houses.createDevice(data, photoFile);
    setUploading(false);

    if (response && response.success) {
      handleShowClose();
      onRefresh();
      Success('Device created successfully');
    } else {
      notify(response?.message || 'There is an error');
    }
  };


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


  const handleStatusFlip = async (id) => {
    const response = await houses.flipDevice(id)
    if (response && response.success) {
      onRefresh()
      Success('Device updated successfully')
    } else {
      notify('There is an error')
    }
  }

  // Global device control functions
  const handleTurnAllOn = async () => {
    if (devicesList.length === 0) {
      notify('No devices to turn on');
      return;
    }
    
    setBulkOperationLoading(true);
    const response = await houses.toggleAllDevicesInRoom(id, 'on');
    setBulkOperationLoading(false);
    
    if (response && response.success) {
      onRefresh();
      Success(`All ${response.data.devicesUpdated} devices turned on successfully`);
    } else {
      notify(response?.message || 'There is an error');
    }
  };

  const handleTurnAllOff = async () => {
    if (devicesList.length === 0) {
      notify('No devices to turn off');
      return;
    }
    
    setBulkOperationLoading(true);
    const response = await houses.toggleAllDevicesInRoom(id, 'off');
    setBulkOperationLoading(false);
    
    if (response && response.success) {
      onRefresh();
      Success(`All ${response.data.devicesUpdated} devices turned off successfully`);
    } else {
      notify(response?.message || 'There is an error');
    }
  };


  const [edit, setEdit] = useState(false)
  const [editName, setEditName] = useState('')

  const handleEditShow = () => {
    setEdit(true)
    setEditName(roomName)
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
    const response = await houses.editRoom(id, data)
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

  const handleDeleteSubmit = async () => {
    const response = await houses.deleteRoom(id);
    if (response && response.success === true) {

      setIsDelete(false);
      Success('House deleted successfully');
      router.push(`/houses/${id}`);
    } else {
      notify('There is an error');
    }
  };

  const [deviceEdit, setDeviceEdit] = useState(false)
  const [deviceEditName, setDeviceEditName] = useState('')
  const [deviceEditKw, setDeviceEditKw] = useState('')
  const [deviceEditPhotoFile, setDeviceEditPhotoFile] = useState(null)
  const [deviceEditPhotoPreview, setDeviceEditPhotoPreview] = useState(null)
  const [deviceEditIsAnalyzing, setDeviceEditIsAnalyzing] = useState(false)
  const [deviceEditShowAnalysisModal, setDeviceEditShowAnalysisModal] = useState(false)
  const [deviceEditAnalyzedKw, setDeviceEditAnalyzedKw] = useState(null)
  const deviceEditFileInputRef = useRef(null)
  const handleDeviceEditShow = (item) => {
    setDeviceEdit(item)
    setDeviceEditName(item?.name)
    setDeviceEditKw(item?.kw || '')
    setDeviceEditPhotoFile(null)
    setDeviceEditPhotoPreview(null)
    setDeviceEditAnalyzedKw(null)
    setDeviceEditShowAnalysisModal(false)
  }
  const handleDeviceEditClose = () => {
    setDeviceEdit(false)
    setDeviceEditName('')
    setDeviceEditKw('')
    setDeviceEditPhotoFile(null)
    setDeviceEditPhotoPreview(null)
    setDeviceEditAnalyzedKw(null)
    setDeviceEditShowAnalysisModal(false)
    if (deviceEditFileInputRef.current) {
      deviceEditFileInputRef.current.value = '';
    }
  }

  const handleDeviceEditSubmit = async () => {
    if (!deviceEditName) {
      notify('Please enter Device name')
      return
    }

    const formData = new FormData();
    formData.append('name', deviceEditName);
    
    // Add KW if provided
    if (deviceEditKw && deviceEditKw !== '') {
      formData.append('kw', deviceEditKw);
    }
    
    // Add photo if selected
    if (deviceEditPhotoFile) {
      formData.append('photo', deviceEditPhotoFile);
    }

    setUploading(true)
    const response = await houses.editDevice(deviceEdit?._id, formData)
    if (response && response.success) {
      handleDeviceEditClose()
      setUploading(false)
      onRefresh()
      Success('Device updated successfully')
    } else {
      notify('There is an error')
      setUploading(false)
    }
  }


  const [deviceDelete, setDeviceDelete] = useState(false);
  const handleDeviceDeleteClose = () => {
    setDeviceDelete(false);
  };
  const handleDeviceDeleteShow = (item) => {
    setDeviceDelete(item);
  };
  const handleDeviceDeleteSubmit = async () => {
    const response = await houses.deleteDevice(deviceDelete?._id);
    if (response && response.success === true) {
      setDeviceDelete(false);
      Success('Device deleted successfully');
      onRefresh()
    } else {
      notify('There is an error');
    }
  };


  const calcUptimeSec = (device) => {
    return calcUptimeInSeconds(device.last_turn_on);
  };



  const formatUptime = (sec) => {
    const dur = dayjs.duration(sec * 1000);
    return `${Math.floor(dur.asHours())}h ${dur.minutes()}m ${dur.seconds()}s`;
  };

  const calcEnergyUsedKWh = (device) => {
    return calcEnergyUsedKWhNumber(device.kw, device.last_turn_on);
  };


  const calcTotalCost = (device) => {
    const kwh = calcEnergyUsedKWh(device);
    return calcTotalCostNumber(kwh, price_per_kwh);
  };

  const [tempView, setTempView] = useState(false);
  const [deviceData, setDeviceData] = useState(null);

  const handleTempViewClose = () => {
    setTempView(false);

    setDeviceData(null);
  };

  const handleTempView = (id) => {
    setTempView(true);
    getSingleDevice(id);
  }


  const getSingleDevice = async (id) => {
    try {
      const device = await houses.getDevice(id)

      if (device && device.success) {
        const data = device.data;
        // const { device: deviceData, archivedDevice } = data || {};
        setDeviceData(data);
      } else {
        notify('Device not found');
        handleTempViewClose();
      }
    } catch (error) {
      console.error("Error fetching device data:", error);
      handleTempViewClose();
      notify('There was an error fetching device data');
    }
  }


  const [usagekwhView, setUsagekwhView] = useState(false);

  const handleUsagekwhViewClose = () => {
    setUsagekwhView(false);
    setDeviceData(null);
  }


  const handleUsagekwhView = (id) => {
    setUsagekwhView(true);
    getSingleDevice(id);
  }

  const openScheduleModal = (device) => {
    setSchedDevice(device);
    setStartTime(device.startTime ?? '');   // existing values if any
    setEndTime(device.endTime ?? '');
    setSchedModal(true);
  };

  const closeScheduleModal = () => {
    setSchedModal(false);
    setSchedDevice(null);
    setStartTime('');
    setEndTime('');
  };

  // PATCH /devices/:id/schedule
  const saveSchedule = async () => {
    if (!schedDevice) return;
    if (startTime && !/^[0-2]\d:[0-5]\d$/.test(startTime)) return notify('Start time HH:MM');
    if (endTime && !/^[0-2]\d:[0-5]\d$/.test(endTime)) return notify('End time HH:MM');

    setUploading(true);
    const res = await houses.updateDeviceSchedule(schedDevice._id, { startTime, endTime });
    setUploading(false);

    if (res?.success) {
      Success('Schedule updated');
      closeScheduleModal();
      onRefresh();
    } else {
      notify(res?.message || 'There is an error');
    }
  };



  const [usageView, setUsageView] = useState(false);
  const [usagekwh, setUsagekwh] = useState('');
  const [usageSecStep, setUsageSecStep] = useState(1);
  const [differentUsagekwh, setDifferentUsagekwh] = useState('');

  const handleUsageViewClose = () => {
    setUsageView(false);
    setUsagekwh('');
    setUsageSecStep(1);
    setDifferentUsagekwh('');
  }

  const handleUsageView = (item) => {
    setUsageView(item);
  }

  const calcUsage = () => {
    if (!usagekwh) {
      notify('Please enter usage seconds');
      return;
    }

    const device = usageView;
    const energyUsedKWh = calcEnergyUsedKWh(device);
    const differentUsagekwh = (usagekwh - energyUsedKWh).toFixed(3);
    setDifferentUsagekwh(differentUsagekwh);


    setUsageSecStep(2);
  }
  console.log(deviceData);

  // Photo functions for device editing
  const handleDeviceEditPhotoSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setDeviceEditPhotoFile(file);
        const objectUrl = URL.createObjectURL(file);
        setDeviceEditPhotoPreview(objectUrl);
      } else {
        notify('Please select an image file');
      }
    }
  };

  const removeDeviceEditPhoto = () => {
    setDeviceEditPhotoFile(null);
    if (deviceEditPhotoPreview) {
      URL.revokeObjectURL(deviceEditPhotoPreview);
      setDeviceEditPhotoPreview(null);
    }
    if (deviceEditFileInputRef.current) {
      deviceEditFileInputRef.current.value = '';
    }
  };

  const analyzeDeviceEditPhoto = async () => {
    if (!deviceEditPhotoFile) {
      notify('Please select a photo first');
      return;
    }

    console.log('Analyzing device edit photo:', deviceEditPhotoFile);
    setDeviceEditIsAnalyzing(true);
    try {
      const response = await houses.analyzeDevicePhoto({}, deviceEditPhotoFile);
      console.log('Photo analysis response:', response);
      if (response && response.success) {
        setDeviceEditAnalyzedKw(response.data.estimatedKw);
        setDeviceEditShowAnalysisModal(true);
      } else {
        notify(response?.message || 'Failed to analyze photo');
      }
    } catch (error) {
      console.error('Error analyzing photo:', error);
      notify('Error analyzing photo');
    } finally {
      setDeviceEditIsAnalyzing(false);
    }
  };

  const confirmDeviceEditAnalysis = () => {
    if (deviceEditAnalyzedKw !== null) {
      setDeviceEditKw(deviceEditAnalyzedKw);
    }
    setDeviceEditShowAnalysisModal(false);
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
                {roomName} Devices
              </>
            }
          </h1>
          <div className="pageHeadActions">
            {!loading && devicesList.length > 0 && (
              <div className="globalControls">
                <button 
                  className='bttn bttn_success' 
                  onClick={handleTurnAllOn}
                  disabled={bulkOperationLoading}
                >
                  {bulkOperationLoading ? <PulseLoader color="#fff" size={8} /> : <LuPower />}
                  Turn All On
                </button>
                <button 
                  className='bttn bttn_danger' 
                  onClick={handleTurnAllOff}
                  disabled={bulkOperationLoading}
                >
                  {bulkOperationLoading ? <PulseLoader color="#fff" size={8} /> : <LuPowerOff />}
                  Turn All Off
                </button>
              </div>
            )}
            <button className='bttn bttn_primary' onClick={handleShow}>
              <LuPlus />
              Add New Device
            </button>
          </div>
        </div>
        <div className="pageContent">
          {!loading && devicesList.length === 0 ?
            <div className="emptyView">
              <div className="empty">
                <img src="/images/icons/empty.png" alt="" />
                <h6>No Devices Found</h6>
                <p>Click the button above to add a new device to this room</p>
              </div>
            </div>
            :
            <div className="row">
              {loading ?
                <LoadingRender />
                :
                devicesList.map((item, index) => (
                  <div className="col-md-4" key={index}>
                    <div className="houseCard deviceCard">
                      <div className="data">
                        <h6>{item.name} Code:{item.code}</h6>
                        <div className="items">
                          <OverlayTrigger
                            placement="right"
                            delay={{ show: 250, hide: 400 }}
                            overlay={renderTooltip({ text: 'Click to flip device status' })}
                          >
                            <span className={`${item.status == 'on' ? 'on' : 'off'}`} onClick={() => handleStatusFlip(item._id)}>
                              {item.status === 'on' ? 'on' : 'off'}
                            </span>
                          </OverlayTrigger>
                          <p><LuPlug /> {item.kw} KW</p>
                        </div>
                        {item.status === 'on' ? (
                          <UptimeTimer initialSec={calcUptimeSec(item)} />
                        ) : (
                          <p className='uptime last'>
                            Last Turn On: {moment(item.last_turn_off).format('DD/MM/YYYY h:mm A')}
                          </p>
                        )}
                        <OverlayTrigger
                          placement="bottom"
                          delay={{ show: 250, hide: 400 }}
                          overlay={renderTooltip({ text: 'Click to view energy used' })}
                        >
                          <p className='energy tempViewCLick' onClick={() => handleUsagekwhView(item._id)}>
                            <span>
                              Energy Used: {calcEnergyUsedKWh(item)} kWh
                            </span>
                            <LuMousePointerClick />
                          </p>
                        </OverlayTrigger>


                        <OverlayTrigger
                          placement="bottom"
                          delay={{ show: 250, hide: 400 }}
                          overlay={renderTooltip({ text: 'Click to view total cost' })}
                        >
                          <p className='cost tempViewCLick' onClick={() => handleUsagekwhView(item._id)}>
                            <span>
                              Total Cost: {calcTotalCost(item)} ₪
                            </span>
                            <LuMousePointerClick />
                          </p>
                        </OverlayTrigger>
                        <OverlayTrigger
                          placement="bottom"
                          delay={{ show: 250, hide: 400 }}
                          overlay={renderTooltip({ text: 'Click to view temperature history' })}
                        >
                          <p className='temperature tempViewCLick' onClick={() => handleTempView(item._id)}>
                            <span> Temperature: <span className={item.temperature > 45 ? 'overHeated' : ''}>{item.temperature ?? 0}°C</span></span> <LuMousePointerClick />
                          </p>
                        </OverlayTrigger>
                        <hr />
                        <div className="actionsButtons">
                          <button className='bttn bttn_outline' onClick={() => handleDeviceEditShow(item)}>
                            <LuSquarePen />
                            Edit
                          </button>
                          <button className='bttn bttn_outline' onClick={() => openScheduleModal(item)}>
                            <LuClock /> Schedule
                          </button>
                          <button className='bttn bttn_danger' onClick={() => handleDeviceDeleteShow(item)}>
                            <LuTrash2 />
                            Delete
                          </button>
                        </div>
                        <div className="usCompare">
                          <button onClick={() => handleUsageView(item)}>
                            <MdCompareArrows /> Usage Compare
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                ))}
            </div>
          }
          <div className="pageFoot">
            <hr />
            <div className="actionsButtons">
              <button className='bttn bttn_outline' onClick={handleEditShow}>
                <LuSquarePen />
                Edit
              </button>
              <button className='bttn bttn_danger' onClick={handleDeleteShow}>
                <LuTrash2 />
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
      <Modal centered show={show} onHide={handleShowClose}>
        <Modal.Body>
          <div className="modalHead">
            <h6>New Device in {roomName}</h6>
            <button onClick={handleShowClose}><MdClose /></button>
          </div>
          <div className="modalBody formModal">
            <div className="row">
              <div className="col-md-6">
                <div className="inputBox">
                  <label htmlFor="name">Device Name</label>
                  <input type="text" id="name" placeholder="Device Name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
              </div>
              <div className="col-md-6">
                <div className="inputBox">
                  <label htmlFor="code">Code</label>
                  <input type="number" id="code" placeholder="Code" value={code} onChange={(e) => setCode(e.target.value)} />
                </div>
              </div>
              <div className="col-md-6">
                <div className="inputBox">
                  <label htmlFor="kw">KW</label>
                  <input type="text" id="kw" placeholder="KW" value={kw} onChange={(e) => setKw(e.target.value)} />
                </div>
              </div>
              {/* <div className="col-md-6">
                <div className="inputBox">
                  <label htmlFor="temperature">Temperature</label>
                  <input type="text" id="temperature" placeholder="Temperature" value={temperature} onChange={(e) => setTemperature(e.target.value)} />
                </div>
              </div> */}
              <div className="col-md-2">
                <div className="inputBox">
                  <label htmlFor="status">Status</label>
                  <button className={`bttn bttn_${status ? 'primary' : 'gray'}`} onClick={() => setStatus(!status)}>
                    {status ? 'On' : 'Off'}
                  </button>
                </div>
              </div>
              <div className="col-md-6">
                <div className="inputBox">
                  <label htmlFor="photo">Device Photo</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="photo"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoSelect}
                    style={{ display: 'none' }}
                  />
                  <button 
                    className='bttn bttn_outline' 
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <LuCamera /> Take Photo
                  </button>
                  <small className="photo-tips">
                    💡 Tip: Take a clear photo of the device's power label or nameplate for better AI analysis. 
                    Common devices: Refrigerator (0.5-1.5 kW), AC (1-3 kW), Heater (1-2 kW), TV (0.1-0.3 kW)
                  </small>
                  {photoPreview && (
                    <div className="photo-preview">
                      <img src={photoPreview} alt="Device Photo Preview" />
                      <button className='bttn bttn_outline' onClick={removePhoto}>
                        <LuX /> Remove Photo
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="modalFooter">
            <button disabled={uploading || isAnalyzing} className="bttn bttn_primary" onClick={() => handleCreateSubmit()}>
              {uploading && <PulseLoader color={"#fff"} size={4} />}
              {isAnalyzing && <PulseLoader color={"#fff"} size={4} />}
              {isAnalyzing ? 'Analyzing Photo...' : 'Submit'}
            </button>
            <button className='bttn bttn_gray' onClick={handleShowClose}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal centered show={edit} onHide={handleEditClose}>
        <Modal.Body>
          <div className="modalHead">
            <h6>Edit Room</h6>
            <button onClick={handleEditClose}><MdClose /></button>
          </div>
          <div className="modalBody formModal">
            <div className="inputBox">
              <label htmlFor="name">Room Name</label>
              <input type="text" id="name" placeholder="Room Name" value={editName} onChange={(e) => setEditName(e.target.value)} />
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
            <h6>Delete Room</h6>
            <button onClick={handleDeleteClose}><MdClose /></button>
          </div>
          <div className="modalBody">
            <h5>Delete Room "{roomName}"</h5>
            <p>Are you sure you want to delete this room and all its devices?</p>
          </div>
          <div className="modalFooter">
            <button className="bttn bttn_danger" onClick={() => handleDeleteSubmit()}>Delete</button>
            <button className='bttn bttn_gray' onClick={handleDeleteClose}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal centered show={deviceDelete} onHide={handleDeviceDeleteClose}>
        <Modal.Body>
          <div className="modalHead">
            <h6>Delete Device</h6>
            <button onClick={handleDeviceDeleteClose}><MdClose /></button>
          </div>
          <div className="modalBody">
            <h5>Delete Device "{deviceDelete?.name}"</h5>
            <p>Are you sure you want to delete this device?</p>
          </div>
          <div className="modalFooter">
            <button className="bttn bttn_danger" onClick={() => handleDeviceDeleteSubmit()}>Delete</button>
            <button className='bttn bttn_gray' onClick={handleDeviceDeleteClose}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal centered show={deviceEdit} onHide={handleDeviceEditClose}>
        <Modal.Body>
          <div className="modalHead">
            <h6>Edit Device</h6>
            <button onClick={handleDeviceEditClose}><MdClose /></button>
          </div>
          <div className="modalBody formModal">
            <div className="inputBox">
              <label htmlFor="name">Device Name</label>
              <input type="text" id="name" placeholder="Device Name" value={deviceEditName} onChange={(e) => setDeviceEditName(e.target.value)} />
            </div>
            
            <div className="inputBox">
              <label htmlFor="kw">Power Consumption (kW)</label>
              <input 
                type="number" 
                id="kw" 
                placeholder="e.g., 1.5" 
                step="0.01" 
                min="0"
                value={deviceEditKw} 
                onChange={(e) => setDeviceEditKw(e.target.value)} 
              />
            </div>

            <div className="inputBox">
              <label>Device Photo (Optional - for KW analysis)</label>
              <div className="photo-upload-section">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleDeviceEditPhotoSelect}
                  ref={deviceEditFileInputRef}
                  style={{ display: 'none' }}
                />
                <button 
                  type="button" 
                  className='bttn bttn_outline' 
                  onClick={() => deviceEditFileInputRef.current?.click()}
                >
                  <LuCamera /> Take Photo
                </button>
                {deviceEditPhotoFile && (
                  <button 
                    type="button" 
                    className='bttn bttn_outline' 
                    onClick={analyzeDeviceEditPhoto}
                    disabled={deviceEditIsAnalyzing}
                  >
                    {deviceEditIsAnalyzing ? (
                      <>
                        <PulseLoader color={"#000"} size={4} />
                        Analyzing...
                      </>
                    ) : (
                      'Analyze Photo for KW'
                    )}
                  </button>
                )}
                <small className="photo-tips">
                  💡 Tip: Take a clear photo of the device's power label or nameplate for better AI analysis. 
                  Common devices: Refrigerator (0.5-1.5 kW), AC (1-3 kW), Heater (1-2 kW), TV (0.1-0.3 kW)
                </small>
                {deviceEditPhotoPreview && (
                  <div className="photo-preview">
                    <img src={deviceEditPhotoPreview} alt="Device Photo Preview" />
                    <button className='bttn bttn_outline' onClick={removeDeviceEditPhoto}>
                      <LuX /> Remove Photo
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="modalFooter">
            <button disabled={uploading} className="bttn bttn_primary" onClick={() => handleDeviceEditSubmit()}>
              {uploading &&
                <PulseLoader color={"#fff"} size={4} />
              }
              Submit
            </button>
            <button className='bttn bttn_gray' onClick={handleDeviceEditClose}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal size='lg' centered show={tempView} onHide={handleTempViewClose}>
        <Modal.Body>
          <div className="modalHead">
            <h6>Device Data</h6>
            <button onClick={handleTempViewClose}><MdClose /></button>
          </div>
          <div className="modalBody pt-2 pb-2">
            {deviceData ? (
              <>
                <div className="row">
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Name:</strong> <p>{deviceData.device.name}</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Code:</strong> <p>{deviceData.device.code}</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Status:</strong> <p>{deviceData.device.status}</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>KW:</strong> <p>{deviceData.device.kw} KW</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Total Uptime:</strong> <p>{formatUptime(deviceData.device.total_uptime)}</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Energy Used:</strong> <p>{calcEnergyUsedKWh(deviceData.device)} kWh</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Total Cost:</strong> <p>{calcTotalCost(deviceData.device)} ₪</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Temperature:</strong> <p>{deviceData.device.temperature}°C</p></div>
                  </div>
                  <div className="col-md-12">
                    <div className="tempHistory">
                      <h6>Temperature History</h6>
                      <TemperatureChart data={deviceData?.archivedDevice} />

                      {/* <TemperatureChart data={tempData} /> */}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className='pt-4 pb-4'>
                <PulseLoader color={"#000"} size={10} />
              </div>
            )}
          </div>
        </Modal.Body>
      </Modal>

      <Modal size='lg' centered show={usagekwhView} onHide={handleUsagekwhViewClose}>
        <Modal.Body>
          <div className="modalHead">
            <h6>Device Data</h6>
            <button onClick={handleUsagekwhViewClose}><MdClose /></button>
          </div>
          <div className="modalBody pt-2 pb-2">
            {deviceData ? (
              <>
                <div className="row">
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Name:</strong> <p>{deviceData.device.name}</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Code:</strong> <p>{deviceData.device.code}</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Status:</strong> <p>{deviceData.device.status}</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>KW:</strong> <p>{deviceData.device.kw} KW</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Total Uptime:</strong> <p>{formatUptime(deviceData.device.total_uptime)}</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Energy Used:</strong> <p>{calcEnergyUsedKWh(deviceData.device)} kWh</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Total Cost:</strong> <p>{calcTotalCost(deviceData.device)} ₪</p></div>
                  </div>
                  <div className="col-md-6">
                    <div className='modelItem'><strong>Temperature:</strong> <p>{deviceData.device.temperature}°C</p></div>
                  </div>
                  <div className="col-md-12">
                    <div className="tempHistory">
                      <h6>Usage History</h6>
                      <UsageChart history={deviceData?.archivedDevice} price_per_kwh={price_per_kwh} />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className='pt-4 pb-4'>
                <PulseLoader color={"#000"} size={10} />
              </div>
            )}
          </div>
        </Modal.Body>
      </Modal>

      <Modal centered show={usageView} onHide={handleUsageViewClose}>
        <Modal.Body>
          <div className="modalHead">
            <h6>Device "{usageView?.name}" Usage History</h6>
            <button onClick={handleUsageViewClose}><MdClose /></button>
          </div>
          <div className="modalBody compareModal pt-2 pb-2">
            {usageSecStep === 1 ?
              <div className="inputBox mt-2">
                <label htmlFor="uSec">Usage kWh</label>
                <input type="number" id="uSec" placeholder="Enter Usage kWh" value={usagekwh} onChange={(e) => setUsagekwh(e.target.value)} />
              </div>
              :
              <div className='diffUsage'>
                <h6>Different is Usage</h6>
                <h4 className={`${differentUsagekwh < 0 ? 'negative' : 'positive'}`}>
                  {differentUsagekwh ? `${differentUsagekwh} kWh` : '—'}
                </h4>
              </div>
            }
          </div>
          <div className="modalFooter">
            {usageSecStep === 1 ?
              <button className="bttn bttn_primary" onClick={() => calcUsage()}>
                Compare
              </button>
              : null}
            <button className='bttn bttn_gray' onClick={handleUsageViewClose}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal centered show={schedModal} onHide={closeScheduleModal}>
        <Modal.Body>
          <div className="modalHead">
            <h6>Edit Schedule – {schedDevice?.name}</h6>
            <button onClick={closeScheduleModal}><MdClose /></button>
          </div>

          <div className="modalBody formModal">
            <div className="row">
              <div className="col-md-6">
                <div className="inputBox">
                  <label htmlFor="start">Start Time (HH:MM)</label>
                  <input
                    id="start" type="time" value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-md-6">
                <div className="inputBox">
                  <label htmlFor="end">End Time (HH:MM)</label>
                  <input
                    id="end" type="time" value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="modalFooter">
            <button disabled={uploading} className="bttn bttn_primary" onClick={saveSchedule}>
              {uploading && <PulseLoader color="#fff" size={4} />} Save
            </button>
            <button className='bttn bttn_gray' onClick={closeScheduleModal}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>

      {/* AI Analysis Modal */}
      <Modal centered show={showAnalysisModal} onHide={() => setShowAnalysisModal(false)}>
        <Modal.Body>
          <div className="modalHead">
            <h6>AI Photo Analysis Result</h6>
            <button onClick={() => setShowAnalysisModal(false)}><MdClose /></button>
          </div>
          <div className="modalBody formModal">
            <div className="analysis-result">
              <div className="photo-preview">
                <img src={photoPreview} alt="Device Photo" />
              </div>
              <div className="analysis-info">
                <h6>Power Consumption</h6>
                {analyzedKw > 0 ? (
                  <>
                    <p className="estimated-kw">{analyzedKw} KW</p>
                    <p className="analysis-note">
                      AI has analyzed your device photo and estimated the power consumption. 
                      You can edit this value before creating the device.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="estimated-kw manual-entry">Manual Entry Required</p>
                    <p className="analysis-note">
                      AI could not determine the power consumption from the photo. 
                      Please enter the KW value manually based on the device specifications.
                    </p>
                  </>
                )}
              </div>
              <div className="inputBox">
                <label htmlFor="finalKw">Power Consumption (KW)</label>
                <input 
                  type="number" 
                  id="finalKw" 
                  placeholder="Enter KW" 
                  value={analyzedKw} 
                  onChange={(e) => setAnalyzedKw(parseFloat(e.target.value) || 0)}
                  step="0.1"
                  min="0"
                />
              </div>
            </div>
          </div>
          <div className="modalFooter">
            <button disabled={uploading} className="bttn bttn_primary" onClick={createDevice}>
              {uploading && <PulseLoader color={"#fff"} size={4} />}
              Create Device
            </button>
            <button className='bttn bttn_gray' onClick={() => setShowAnalysisModal(false)}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>

      {/* AI Analysis Modal for Device Editing */}
      <Modal centered show={deviceEditShowAnalysisModal} onHide={() => setDeviceEditShowAnalysisModal(false)}>
        <Modal.Body>
          <div className="modalHead">
            <h6>AI Photo Analysis Result</h6>
            <button onClick={() => setDeviceEditShowAnalysisModal(false)}><MdClose /></button>
          </div>
          <div className="modalBody formModal">
            <div className="analysis-result">
              <div className="photo-preview">
                <img src={deviceEditPhotoPreview} alt="Device Photo" />
              </div>
              <div className="analysis-info">
                <h6>Power Consumption</h6>
                {deviceEditAnalyzedKw > 0 ? (
                  <>
                    <p className="estimated-kw">{deviceEditAnalyzedKw} KW</p>
                    <p className="analysis-note">
                      AI has analyzed your device photo and estimated the power consumption. 
                      You can edit this value before updating the device.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="estimated-kw manual-entry">Manual Entry Required</p>
                    <p className="analysis-note">
                      AI could not determine the power consumption from the photo. 
                      Please enter the KW value manually based on the device specifications.
                    </p>
                  </>
                )}
              </div>
              <div className="inputBox">
                <label htmlFor="finalEditKw">Power Consumption (KW)</label>
                <input 
                  type="number" 
                  id="finalEditKw" 
                  placeholder="Enter KW" 
                  value={deviceEditAnalyzedKw} 
                  onChange={(e) => setDeviceEditAnalyzedKw(parseFloat(e.target.value) || 0)}
                  step="0.1"
                  min="0"
                />
              </div>
            </div>
          </div>
          <div className="modalFooter">
            <button disabled={uploading} className="bttn bttn_primary" onClick={confirmDeviceEditAnalysis}>
              {uploading && <PulseLoader color={"#fff"} size={4} />}
              Use This KW
            </button>
            <button className='bttn bttn_gray' onClick={() => setDeviceEditShowAnalysisModal(false)}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>

    </div >
  )
}

export default DevicesPage