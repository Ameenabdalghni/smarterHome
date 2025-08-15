import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import ActiveLink from './activeLink'
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import PageLoader from './pageLoader';
import { Link as ScrollLink } from 'react-scroll';
import $ from 'jquery';
import { Modal } from 'react-bootstrap';
import { notify, Success } from './error';
import login from '@/controllers/login';
import Cookies from 'js-cookie';
import { PulseLoader } from "react-spinners";
import { LuHouse, LuLogOut } from 'react-icons/lu';

const Header = (props) => {
  const { t } = useTranslation('home');
  const router = useRouter();
  const [navMenu, setNavMenu] = useState(false);
  const [navTop, setNavTop] = useState(false);
  const [token, setToken] = useState(null);
  const { asPath } = router;
  useEffect(() => {
    const tokenFromCookie = Cookies.get('smh:token');
    setToken(tokenFromCookie);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    $(document).on("scroll", () => {
      if (window.scrollY > 40) {
        setNavTop(true);
      } else {
        setNavTop(false);
      }
    });
  }, []);

  const handleCloseMenu = () => {
    setNavMenu(false);

  }


  const [loading, setLoading] = useState(false);

  const Links = () => {
    return (
      <>
        {asPath === '/' ?
          <>
            <ScrollLink onClick={handleCloseMenu} className='nav-link' offset={-100} to="features">Features</ScrollLink>
            <ScrollLink onClick={handleCloseMenu} className='nav-link' offset={-100} to="works">How It Works</ScrollLink>
            <ScrollLink onClick={handleCloseMenu} className='nav-link' offset={-100} to="contact">Contact</ScrollLink>
          </>

          :
          <>
            <div onClick={handleCloseMenu}>
              <ActiveLink href="/#features">Features</ActiveLink>
            </div>
            <div onClick={handleCloseMenu}>
              <ActiveLink href="/#works">How It Works</ActiveLink>
            </div>
            <div onClick={handleCloseMenu}>
              <ActiveLink href="/#contact">Contact</ActiveLink>
            </div>
          </>
        }
      </>
    )
  }

  const [loginShow, setLoginShow] = useState(false);
  const [registerShow, setRegisterShow] = useState(false);

  const handleLoginShowClose = () => {
    setLoginShow(false);
  }
  const handleLoginShow = () => {
    setLoginShow(true);
    setRegisterShow(false);
  }

  const handleRegisterShowClose = () => {
    setRegisterShow(false);
  }
  const handleRegisterShow = () => {
    setRegisterShow(true);
    setLoginShow(false);
  }

  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const handleLogin = async () => {
    if (!loginPhone) {
      notify("Please enter your Phone number");
      return;
    }
    if (!loginPassword) {
      notify("Please enter your password");
      return;
    }
    setLoginLoading(true);
    const data = {
      phone: loginPhone,
      password: loginPassword
    }

    const response = await login.login(data);
    if (response && response.success) {
      Cookies.set('isAuthed', true, { expires: 7, secure: true, sameSite: 'Strict' });
      Cookies.set('smh:token', `${response.data.token}`, { expires: 7, secure: true, sameSite: 'Strict' });
      Success("Login successful");
      setToken(response.data.token);
      setLoginLoading(false);
      setLoginPhone("");
      setLoginPassword("");
      setLoginShow(false);
      router.push('/houses');
    }
  }

  const [first_name, setFirstName] = useState("");
  const [last_name, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  const handleRegister = async () => {
    if (!first_name) {
      notify("Please enter your first name");
      return;
    }
    if (!last_name) {
      notify("Please enter your last name");
      return;
    }
    if (!phone) {
      notify("Please enter your phone number");
      return;
    }
    if (!email) {
      notify("Please enter your email");
      return;
    }
    if (!password) {
      notify("Please enter your password");
      return;
    }
    setRegLoading(true);

    const data = {
      first_name: first_name,
      last_name: last_name,
      phone: phone,
      email: email,
      password: password
    }

    const response = await login.register(data);

    if (response && response.success) {
      Success("Registration successful");
      setRegLoading(false);
      setFirstName("");
      setLastName("");
      setLoginPhone(phone);
      setPhone("");
      setEmail("");
      setPassword("");
      setRegisterShow(false);
      setLoginShow(true);
    }
  }


  const handleLogout = () => {
    Cookies.remove('smh:token');
    Cookies.remove('isAuthed');
    setToken(null);
    Success("Logout successful");
    router.push('/');
    handleCloseMenu();
  }


  const Actions = () => {
    return (
      <div className="actions">
        {token ?
          <>
            <button className='bttn bttn_primary' onClick={() => { router.push('/houses'); handleCloseMenu() }}>
              <LuHouse />
              My Houses
            </button>
            <button className='bttn bttn_outline' onClick={handleLogout}>
              <LuLogOut />
              Logout
            </button>
          </>
          :
          <>
            <button className='bttn bttn_outline' onClick={handleLoginShow}>Login</button>
            <button className='bttn bttn_primary' onClick={handleRegisterShow}>Register</button>
          </>
        }
      </div>
    )
  }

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
      <Modal centered show={loginShow} onHide={handleLoginShowClose} className="loginModal">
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
      <Modal centered show={registerShow} onHide={handleRegisterShowClose} className="loginModal">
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
}

export default Header