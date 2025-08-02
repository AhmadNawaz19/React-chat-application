import React, {    useEffect, useRef, useState } from 'react'
import './chat.css'
import  {io} from 'socket.io-client';
import axios from 'axios';

const chatHome = () => {

  const [typeMsg, setTypeMsg] = useState({msg: '', from: ''});
  const [recieveMsg, setReceiveMsg] = useState([])
  const [userCount, setUserCount] = useState(0);
  const [myid, setMyid] = useState('')
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState(null);
  const [profile, setProfile] = useState(null);

  const socket = io('http://localhost:8000');

  const Msg = (e) => {
    e.preventDefault();
    setTypeMsg(prev => ({
      ...prev,
      msg: e.target.value
    }));

  }

  // count online users..
  useEffect(() => {
    socket.on("connect", () => {

    setMyid(socket.id);

    setTypeMsg(prev => ({
      ...prev,
      from: socket.id
    }));

    socket.emit('register', socket.id)

    socket.on('usersid', (ids) => {
      setUserCount(Object.keys(ids).length)
    })
    return () => {
      socket.off('usersid');
      socket.off('connect');
    };
  })
  }, []);

  // send messege to users..
 const send = () => {
  socket.emit('msg', typeMsg);
};

useEffect(() => {
  socket.on('msg', (msg) => {
    console.log(msg);
    setReceiveMsg(prev => [...prev, msg]);
  });

  return () => {
    socket.off('msg'); // Clean up on unmount
  };
}, []);

useEffect(() => {
  axios.get('http://localhost:8000/user', {withCredentials:true}).then((response) => {
    console.log(response.data)
    setUser(response.data);
  }).catch((err) => {
    console.log(err)
  })  
}, [])

useEffect(() => {
  axios.get('http://localhost:8000/users', {withCredentials:true}).then((response) => {
    setUsers(response.data);
  }).catch((err) => {
    console.log(err)
  })
},[])

const uploadFile = (e) => {
  e.preventDefault();
  const formData = new FormData();
  formData.append('file', profile);
  axios.post('http://localhost:8000/profile',formData, {
    withCredentials:true,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }).then((response) => {
    console.log(response.data)

  })
}

const updateName = useRef();
useEffect(() => {
  updateName.current.style.display = "none";
}, [])

const showUpdateName = () => {
  updateName.current.style.display = "block"
}

const [update, setUpdate] = useState('');
const updateUserName = () => {
  axios.post('http://localhost:8000/update', {update}, {withCredentials:true}).then((response) => {
    console.log(response.data)
  })
}

  return (
    <div className='chatMain'>

        <div className="userProfiles">
           {users && users.length > 0 ? (
              users.map((user, idx) => (
                <div className="profile" key={idx}>
                  <img
                    src={`/${user?.profile}`}
                    className="profileImg"
                    alt="User profile"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/default.jpg';
                    }}
                  />
                  <h4 className='userName'>{user ? user.username : 'Anynemous'}</h4>
                </div>
              ))
            ) : (
              <p>No users found</p>
            )}
        </div>
        <div className="userChat">

          <div className="userInfo">
            <div className='userAccount'>
                <form >
              <label htmlFor='file' className="profile">
                <img 
                src={`/${user?.profile}`} 
                className='profileImg'
                alt="User profile"
                onError= {(e) => {
                  e.target.onerror = null;
                  e.target.src = '/default.jpg'
                }}
              />
              <h2 onClick={showUpdateName} className='userName'>{user ? user.username : 'Anynemous'}</h2>
                <input type="file" name="file" id="file" onChange={(e) => setProfile(e.target.files[0])} />
                <button onClick={uploadFile}>save</button>
              </label>
              </form>
            </div>
          </div>

              <form className='updateName' ref={updateName} onSubmit={(e) => e.preventDefault()}>
                <input type="text" name='updateName' placeholder='updateName' onChange={(e) => setUpdate(e.target.value)} />
                <button type='submit' onClick={updateUserName}>updateName</button>
              </form> 

          {recieveMsg.map((msg, idx) => (
            <div key={idx} className={msg.from === myid ? "right":'left'}>
                {msg.msg}
            </div>
          ))}

          <div className='sendMsg'>
            <input type="text" placeholder='Type' onChange={Msg} />
            <button className='send' onClick={send}>Send</button>
          </div>
        </div>
      
    </div>
  )
}

export default chatHome
