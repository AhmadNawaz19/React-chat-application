import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import React from 'react'

import App from './App';
import { Auth0Provider } from '@auth0/auth0-react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ChatHome from '../component/chatHome'
import LoginUser from '../component/loginUser'

createRoot(document.getElementById('root')).render(
   <Auth0Provider
        domain="dev-wj4s4d06ufmhjoyc.us.auth0.com"
        clientId="DCJ6ivP5mql07Sv6spYpxwJeAyMBImLq"
        authorizationParams={{
                redirect_uri: window.location.origin,
                audience : "https://ahmadapi.com"
        }}
   >
     <BrowserRouter>
        <Routes>
         <Route path='/' element={<App />}></Route>
         <Route path='/chat' element={<ChatHome />}></Route>
         <Route path='/login' element={<LoginUser />}></Route>
        </Routes>
     </BrowserRouter>
   </Auth0Provider>
)
