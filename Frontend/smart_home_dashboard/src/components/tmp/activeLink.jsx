import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router'
import { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { MdClose } from 'react-icons/md';

function ActiveLink({ children, href }) {
  const { t } = useTranslation('home');

  const router = useRouter()
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleClick = (e) => {
    e.preventDefault();
    if (router.asPath !== href) {
      const isCreatePage = router.asPath.endsWith('/new');
      if (!isCreatePage) {
        router.push(href);
      } else {
        handleShow();
      }
    }
  }

  const handleConfirm = () => {
    router.push(href);
    handleClose();
  };

  return (
    <>
      <a
        href={href}
        onClick={handleClick}
        style={{ textDecoration: 'none' }}
        className={router.asPath === href ? 'active' : ''}
      >
        {children}
      </a>
      <Modal centered show={show} onHide={handleClose}>
        <Modal.Body>
          <div className="modalHead">
            <h6>{t('pageChange.title')}</h6>
            <button onClick={handleClose}><MdClose /></button>
          </div>
          <div className="modalBody">
            <h5>{t('pageChange.subTitle')}</h5>
            <p>{t('pageChange.desc')}</p>
          </div>
          <div className="modalFooter">
            <button className="bttn  bttn-danger" onClick={handleConfirm}>{t('confirm')}</button>
            <button className='bttn bttn-secondary' onClick={handleClose}>{t('cancel')}</button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default ActiveLink