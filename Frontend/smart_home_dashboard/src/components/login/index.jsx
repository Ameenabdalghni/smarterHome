import React, { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import login from "@/controllers/login";
import { notify } from "@/config/error";

import { PulseLoader } from "react-spinners";
import Cookies from "js-cookie";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";

export default function LoginPage() {
  const { t } = useTranslation('home');

  const router = useRouter();
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')




  const handleLogin = async () => {
    let err = []
    if (!email) {
      err.push(t('login.erros.username'))
    }
    if (!password) {
      err.push(t('login.erros.password'))
    }
    if (err.length > 0) {
      notify(err[0]);
    } else {
      handleSubmit()
    }

  }
  const [loading, setLoading] = useState(false)
  const handleSubmit = async () => {
    const data = {
      username: email,
      password
    }
    setLoading(true)
    const response = await login.submitLogin(data)
    if (response && response.success === true) {

      Cookies.set('isAuthed', true, { expires: 7, secure: true, sameSite: 'Strict' });
      Cookies.set('smh-admin:token', `${response.data.token}`, { expires: 7, secure: true, sameSite: 'Strict' });
      router.push('/');
    } else {
      setLoading(false)
      notify(t('login.errors.login'));
    }
  }

  const handleEnterKeyPress = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };
  return (
    <div
      className="loginPage"
      style={{ backgroundImage: 'url(/images/background.webp)' }}
    >
      <div className="signForm fadeInDown">
        <div id="formContent">
          <div>
            <img src="/logo.png" id="icon" alt="User Icon" />
          </div>
          <div>
            <div>
              <input
                onKeyPress={handleEnterKeyPress}
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('login.username')}
              />
              <input
                onKeyPress={handleEnterKeyPress}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder={t('login.password')}
              />
              <button disabled={loading} onClick={handleLogin} className='mt-4'>
                {loading &&
                  <PulseLoader color={"#fff"} size={4} />
                }
                {t('login.login')}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="loginOverlay"></div>

    </div>
  );
}
