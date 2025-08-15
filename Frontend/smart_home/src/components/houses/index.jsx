import houses from '@/controllers/houses'
import React, { useCallback, useEffect, useState } from 'react'
import { Modal } from 'react-bootstrap'
import { LuChevronRight, LuPlus, LuPencil } from 'react-icons/lu'
import Skeleton from 'react-loading-skeleton'
import { MdClose } from 'react-icons/md'
import { notify, Success } from '../tmp/error'
import { PulseLoader } from 'react-spinners'
import { useRouter } from 'next/router'
import Pagination from '@mui/material/Pagination'

/* ────────────────────────────────────────────────────────────────────────── */
/*  Helpers                                                                  */
/* ────────────────────────────────────────────────────────────────────────── */
const LoadingRender = () => (
  <>
    {Array.from({ length: 4 }).map((_, i) => (
      <div className="col-md-3" key={i}>
        <Skeleton height={80} className="mb-4" />
      </div>
    ))}
  </>
)

/* ────────────────────────────────────────────────────────────────────────── */
/*  Component                                                                */
/* ────────────────────────────────────────────────────────────────────────── */
const HousesPage = () => {
  const router = useRouter()

  /*  LIST + PAGINATION  --------------------------------------------------- */
  const [housesList, setHousesList] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const limit = 6

  const fetchPage = async (pageNo = page) => {
    setLoading(true)
    const res = await houses.getList(limit, pageNo)
    if (res?.success) {
      setHousesList(res.data.houses)
      setTotalCount(res.data.totalcount)
    }
    setLoading(false)
  }

  useEffect(() => { fetchPage() }, [page])   // refetch on page change

  /*  ADD / EDIT MODAL  ----------------------------------------------------- */
  const [show, setShow] = useState(false)
  const [editingId, setEditingId] = useState(null)   // null ⇒ create mode
  const [name, setName] = useState('')
  const [moneyLimit, setMoneyLimit] = useState('')
  const [pricePerKwh, setPricePerKwh] = useState('')
  const [uploading, setUploading] = useState(false)

  /* open modal in “create” mode */
  const handleAdd = () => {
    setEditingId(null)
    setName(''); setMoneyLimit(''); setPricePerKwh('')
    setShow(true)
  }

  /* open modal in “edit” mode */
  const handleEdit = (house) => {
    setEditingId(house._id)
    setName(house.name)
    setMoneyLimit(house.money_limit)
    setPricePerKwh(house.price_per_kwh)
    setShow(true)
  }

  const closeModal = () => setShow(false)

  /* validation helper */
  const checkNumber = (v) => v && !isNaN(v) && +v >= 0

  const handleSubmit = async () => {
    if (!name) return notify('Please enter house name')
    if (!checkNumber(moneyLimit)) return notify('Enter a valid money limit')
    if (!checkNumber(pricePerKwh)) return notify('Enter a valid price per kWh')

    const payload = {
      name,
      money_limit: parseFloat(moneyLimit),
      price_per_kwh: parseFloat(pricePerKwh),
    }

    setUploading(true)

    const res = editingId
      ? await houses.edit(editingId, payload)
      : await houses.create(payload)

    setUploading(false)

    if (res?.success) {
      Success(`House ${editingId ? 'updated' : 'created'} successfully`)
      closeModal()
      fetchPage()                       // refresh current page
    } else {
      notify('There was an error, please try again')
    }
  }

  /* pagination click handler */
  const handlePaginate = useCallback(
    (e) => {
      const item = e.target.closest('.MuiPaginationItem-root')
      if (!item) return
      const prev = item.getAttribute('aria-label') === 'Go to previous page'
      const next = item.getAttribute('aria-label') === 'Go to next page'
      let newPage = page
      if (prev && page > 1) newPage = page - 1
      else if (next && page < Math.ceil(totalCount / limit)) newPage = page + 1
      else if (!prev && !next && !isNaN(+item.textContent)) newPage = +item.textContent
      if (newPage !== page) setPage(newPage)
    },
    [page, totalCount, limit]
  )

  /* ───────────────────────────  RENDER  ─────────────────────────── */
  return (
    <div className="page">
      <div className="container">
        {/* HEADER */}
        <div className="pageHead">
          <h1>My Houses</h1>
          <button className="bttn bttn_primary" onClick={handleAdd}>
            <LuPlus /> Add New House
          </button>
        </div>

        {/* CONTENT */}
        <div className="pageContent">
          {loading ? (
            <div className="row"><LoadingRender /></div>
          ) : housesList.length === 0 ? (
            <div className="emptyView">
              <div className="empty">
                <img src="/images/icons/empty.png" alt="" />
                <h6>No Houses Yet</h6>
                <p>Click the button above to add a new house</p>
              </div>
            </div>
          ) : (
            <div className="row">
              {housesList.map((house) => (
                <div className="col-md-3" key={house._id}>
                  <div className="houseCard">
                    <h6>{house.name}</h6>

                    {/* edit pencil */}
                    <div className="goBtn">
                      <button onClick={() => handleEdit(house)}>
                        <LuPencil />
                      </button>
                    </div>

                    <div className="goBtn">
                      <button onClick={() => router.push(`/houses/${house._id}`)}>
                        <LuChevronRight />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalCount > limit && (
            <div className="pageFooter">
              <Pagination
                count={Math.ceil(totalCount / limit)}
                shape="rounded"
                onClick={handlePaginate}
              />
            </div>
          )}
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      <Modal centered show={show} onHide={closeModal} className="loginModal">
        <Modal.Body>
          <div className="modalHead">
            <h6>{editingId ? 'Edit House' : 'New House'}</h6>
            <button onClick={closeModal}><MdClose /></button>
          </div>

          <div className="modalBody formModal">
            <div className="row">
              <div className="col-md-12">
                <div className="inputBox">
                  <label htmlFor="name">House Name</label>
                  <input
                    id="name"
                    type="text"
                    placeholder="House Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-md-6">
                <div className="inputBox">
                  <label htmlFor="money_limit">Money Limit</label>
                  <input
                    id="money_limit"
                    type="number"
                    placeholder="Money Limit"
                    value={moneyLimit}
                    onChange={(e) => setMoneyLimit(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-md-6">
                <div className="inputBox">
                  <label htmlFor="price_per_kwh">Price per kWh</label>
                  <input
                    id="price_per_kwh"
                    type="number"
                    placeholder="Price per kWh"
                    value={pricePerKwh}
                    onChange={(e) => setPricePerKwh(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="modalFooter">
            <button
              disabled={uploading}
              className="bttn bttn_primary"
              onClick={handleSubmit}
            >
              {uploading && <PulseLoader color="#fff" size={4} />}
              Submit
            </button>
            <button className="bttn bttn_gray" onClick={closeModal}>Cancel</button>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  )
}

export default HousesPage
