import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';
import ActiveLink from './activeLink';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import PageLoader from './pageLoader';
import { Link as ScrollLink } from 'react-scroll';
import { Modal } from 'react-bootstrap';
import { notify, Success } from './error';
import login from '@/controllers/login';
import Cookies from 'js-cookie';
import { PulseLoader } from 'react-spinners';
import { LuBell, LuBellRing, LuHouse, LuInfo, LuLogOut } from 'react-icons/lu';
import notifications from '@/controllers/notifications';
import moment from 'moment';

const Header = () => {
  const { t } = useTranslation('home');
  const router = useRouter();
  const { asPath } = router;

  // ────────────────────── state ──────────────────────
  const [navMenu, setNavMenu] = useState(false);
  const [navTop, setNavTop] = useState(false);
  const [token, setToken] = useState(null);

  const [loginShow, setLoginShow] = useState(false);
  const [registerShow, setRegisterShow] = useState(false);

  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [first_name, setFirstName] = useState('');
  const [last_name, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  const [loading] = useState(false); // kept for future page-level loader

  // ────────────────────── helpers ──────────────────────
  const catchApiError = (err, fallback = 'There was an error') => {
    const msgs = err?.response?.data?.errors;
    const msg =
      Array.isArray(msgs) && msgs.length
        ? msgs.join('\n')
        : err?.response?.data?.message || err?.message || fallback;
    notify(msg);
    console.error(err);
  };

  const closeMenus = () => setNavMenu(false);

  // ────────────────────── effects ──────────────────────
  useEffect(() => {
    setToken(Cookies.get('smh:token') || null);
  }, []);

  useEffect(() => {
    const onScroll = () => setNavTop(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // ────────────────────── auth handlers ──────────────────────
  const handleLogin = async () => {
    if (!loginPhone.trim()) return notify('Please enter your Phone number');
    if (!loginPassword) return notify('Please enter your password');

    setLoginLoading(true);
    try {
      const { success, data, message } = await login.login({
        phone: loginPhone.trim(),
        password: loginPassword,
      });
      if (!success) throw new Error(message);

      Cookies.set('isAuthed', true, { expires: 7, secure: true, sameSite: 'Strict' });
      Cookies.set('smh:token', data.token, { expires: 7, secure: true, sameSite: 'Strict' });
      Success('Login successful');

      setToken(data.token);
      setLoginShow(false);
      setLoginPhone('');
      setLoginPassword('');
      closeMenus();
      router.push('/houses');
    } catch (err) {
      notify('Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!first_name.trim()) return notify('Please enter your first name');
    if (!last_name.trim()) return notify('Please enter your last name');
    if (!phone.trim()) return notify('Please enter your phone number');
    if (!email.trim()) return notify('Please enter your email');
    if (!password) return notify('Please enter your password');

    setRegLoading(true);
    try {
      const { success, message } = await login.register({
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        password: password.trim(),
      });
      if (!success) throw new Error(message);

      Success('Registration successful');
      setFirstName('');
      setLastName('');
      setLoginPhone(phone.trim());
      setPhone('');
      setEmail('');
      setPassword('');
      setRegisterShow(false);
      setLoginShow(true);
    } catch (err) {
      catchApiError(err);
    } finally {
      setRegLoading(false);
    }
  };

  const handleLogout = () => {
    Cookies.remove('smh:token');
    Cookies.remove('isAuthed');
    setToken(null);
    Success('Logout successful');
    router.push('/');
    closeMenus();
  };

  const handleRegisterShow = () => {
    setRegisterShow(true);
    setLoginShow(false);
  }

  const handleLoginShow = () => {
    setLoginShow(true);
    setRegisterShow(false);
  }

  const [notificationsList, setNotificationsList] = useState([ ]);
  

  const getNotifications = async () => {
    try {
      const response = await notifications.getList()
      console.log("response",response);
      
      if (!response?.success) {
        notify(response?.message || 'Failed to fetch notifications');
        return;
      }
      const data = response?.data;
      setNotificationsList(data)
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  }

  useEffect(() => {
    console.log("here");
    
    if (token) {
      getNotifications();
    }
  }, [token])


  // ────────────────────── render helpers ──────────────────────
  const Links = () =>
    asPath === '/' ? (
      <>
        <ScrollLink onClick={closeMenus} className="nav-link" offset={-100} to="features">
          Features
        </ScrollLink>
        <ScrollLink onClick={closeMenus} className="nav-link" offset={-100} to="works">
          How It Works
        </ScrollLink>
        <ScrollLink onClick={closeMenus} className="nav-link" offset={-100} to="contact">
          Contact
        </ScrollLink>
      </>
    ) : (
      <>
        <div onClick={closeMenus}>
          <ActiveLink href="/#features">Features</ActiveLink>
        </div>
        <div onClick={closeMenus}>
          <ActiveLink href="/#works">How It Works</ActiveLink>
        </div>
        <div onClick={closeMenus}>
          <ActiveLink href="/#contact">Contact</ActiveLink>
        </div>
      </>
    );

  const [showNotifications, setShowNotifications] = useState(false);
  const notiRef = useRef(null);


  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notiRef.current && !notiRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [notiRef]);

  const Actions = () => (
    <div className="actions">
      {token ? (
        <>
          <div className="notificationsView">
            <button className="notiBtn" onClick={() => setShowNotifications(!showNotifications)}>
              <LuBell />
              {notificationsList.length > 0 ?
                <span>
                  {notificationsList.length}
                </span>
                : null}
            </button>
            {showNotifications && (
              <div className="nofiView" ref={notiRef}>
                {notificationsList.length > 0 ?
                  notificationsList.map((item, i) => (
                    <div className="notification" key={i}>
                      <div className="icon">
                        <LuBellRing />
                      </div>
                      <div className="data">
                        <p>{item.message}</p>
                        <span>{moment(item.date).fromNow()}</span>
                      </div>
                    </div>
                  ))
                  :
                  <p className='empty'>
                    <LuInfo />
                    Empty Notifications
                  </p>
                }
              </div>
            )}
          </div>
          <button
            type="button"
            className="bttn bttn_primary"
            onClick={() => {
              router.push('/houses');
              closeMenus();
            }}
          >
            <LuHouse />
            My Houses
          </button>
          <button type="button" className="bttn bttn_outline" onClick={handleLogout}>
            <LuLogOut />
            Logout
          </button>
        </>
      ) : (
        <>
          <button type="button" className="bttn bttn_outline" onClick={() => { setLoginShow(true); closeMenus(); }}>
            Login
          </button>
          <button type="button" className="bttn bttn_primary" onClick={() => { setRegisterShow(true); closeMenus(); }}>
            Register
          </button>
        </>
      )}
    </div>
  );

  // ────────────────────── JSX ──────────────────────
  return (
    <header className={`header ${navTop || navMenu ? 'scrolled' : ''}`}>
      {loading && <PageLoader />}
      <div className="container">
        <div className="headerData">
          <Link href="/">
            <img src="/logo.png" alt="" />
          </Link>
          <label className="burger menuBtn" htmlFor="burger">
            <input checked={navMenu} onChange={() => setNavMenu(!navMenu)} type="checkbox" id="burger" />
            <span></span>
            <span></span>
            <span></span>
          </label>
          <div className={`mobileMenu ${navMenu ? "active" : ""}`}>
            <div className="links">
              <Links />
              <Actions />
            </div>
          </div>

          <div className="links">
            <Links />
          </div>
          <Actions />
        </div>
      </div>
      <Modal centered show={loginShow} onHide={() => setLoginShow(false)} className="loginModal">
        <Modal.Body>
          <div className="loginForm">
            <div className="modalBody">
              <h4>Welcome Back</h4>
              <p>Please enter your details to login</p>
              <div className='form'>
                <div className="inputBox">
                  <label htmlFor="loginPhone">Phone Number</label>
                  <input type="number" id="loginPhone" placeholder="Enter your Phone Number" value={loginPhone} onChange={(e) => setLoginPhone(e.target.value)} />
                </div>
                <div className="inputBox">
                  <label htmlFor="loginPassword">Password</label>
                  <input type="password" id="loginPassword" placeholder="Enter your password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
                </div>
                <div className="buttons">
                  <button disabled={loginLoading} onClick={handleLogin} type="submit" className='bttn bttn_primary'>
                    {loginLoading &&
                      <PulseLoader color={"#fff"} size={4} />
                    }
                    Login
                  </button>
                </div>
                <div className="dont">
                  <p>Don't have an account? <button onClick={handleRegisterShow}>Register now</button></p>
                </div>
              </div>
            </div>
          </div>
        </Modal.Body>
      </Modal>
      <Modal centered show={registerShow} onHide={() => setRegisterShow(false)} className="loginModal">
        <Modal.Body>
          <div className="loginForm">
            <div className="modalBody">
              <h4>Welcome to our platform</h4>
              <p>Please enter your details to register</p>
              <div className='form'>
                <div className="row">
                  <div className="col-md-6">
                    <div className="inputBox">
                      <label htmlFor="first_name">First Name</label>
                      <input type="text" id="first_name" placeholder="Enter your First Name" value={first_name} onChange={(e) => setFirstName(e.target.value)} />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="inputBox">
                      <label htmlFor="last_name">Last Name</label>
                      <input type="text" id="last_name" placeholder="Enter your Last Name" value={last_name} onChange={(e) => setLastName(e.target.value)} />
                    </div>
                  </div>
                </div>
                <div className="inputBox">
                  <label htmlFor="phone">Phone Number</label>
                  <input type="number" id="phone" placeholder="Enter your Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div className="inputBox">
                  <label htmlFor="email">Email</label>
                  <input type="email" id="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="inputBox">
                  <label htmlFor="password">Password</label>
                  <input type="password" id="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <div className="buttons">
                  <button disabled={regLoading} onClick={handleRegister} type="submit" className='bttn bttn_primary'>
                    {regLoading &&
                      <PulseLoader color={"#fff"} size={4} />
                    }
                    Register
                  </button>
                </div>
                <div className="dont">
                  <p>Already have an account? <button onClick={handleLoginShow}>Login now</button></p>
                </div>
              </div>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </header>
  )
};

export default Header;
