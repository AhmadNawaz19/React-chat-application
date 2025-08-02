import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { useNavigate } from 'react-router-dom'

const loginUser = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        userName : "",
        email : "",
        password : ""
    })

    const userCreat = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name] : e.target.value
        }))
    }

    const signUpUser = () => {
        axios.post('http://localhost:8000/sign',formData, {withCredentials:true}).then((response)=> {
            console.log(response.data)
            navigate('/chat');
        }).catch((err) => {
          console.log(err)
        });
    }

    const LoginUser = () => {
        axios.post('http://localhost:8000/login',formData, {withCredentials:true}).then((response)=> {
            console.log(response.data)
            navigate('/chat');
        }).catch((err) => {
          console.log(err)
        });
    }

    const {user, loginWithRedirect, isAuthenticated, isLoading, getAccessTokenSilently, logout} = useAuth0();
    console.log(user)

    useEffect(() => {
      const fetchToken = async () => {
        let token = await getAccessTokenSilently();
        axios.post('http://localhost:8000/auth0Token', {user}, {
          headers : {
            Authorization :  `Bearer ${token}`
          },
          withCredentials: true
        }).then((response) => {
          console.log(response.data)
        }).catch((err) => {
          console.log(err)
        })
      }
      fetchToken();
    },[isLoading, getAccessTokenSilently, isAuthenticated])

  return (
    <div>
      <form onSubmit={(e) => e.preventDefault()}>
        <input type="text" name='userName' placeholder='userName' onChange={userCreat}/>
        <input type="email" name='email' placeholder='email' onChange={userCreat}/>
        <input type="password" name='password' placeholder='password' onChange={userCreat}/>
        <button type='submit' onClick={signUpUser}>singUp</button>
      </form>

      <form onSubmit={(e) => e.preventDefault()}>
        <input type="email" name='email' placeholder='email' onChange={userCreat}/>
        <input type="password" name='password' placeholder='password' onChange={userCreat}/>
        <button type='submite' onClick={LoginUser}>login</button>
      </form>
      {isAuthenticated ? ( <button onClick={logout}>logOut</button> ):
        <button onClick={loginWithRedirect}>login with google</button>
      }
    </div>
  )
}

export default loginUser
