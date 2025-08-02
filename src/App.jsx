import React from 'react';
import './App.css';
import { useNavigate } from 'react-router-dom';
import LoginUser from '../component/loginUser'
import ChatHome from '../component/chatHome'

const App = () => {
  const navigate = useNavigate();

  const handleStartChatting = () => {
    const isLoggedIn = document.cookie.includes('token=');// ✅ check login condition here

    if (isLoggedIn) {
      navigate('/chat');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className='main'>
      <h1>Chatting</h1>
      <button className='StartChating' onClick={handleStartChatting}>
        Start Chating
      </button>
    </div>
  );
};

export default App;
