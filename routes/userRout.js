import express from 'express';
const app = express();

import crypto from 'crypto';
import path from 'path';
import multer from 'multer';

import bcrypt from 'bcrypt'

import cookieParser from 'cookie-parser';
app.use(cookieParser());

import {
    allUser,
    insertUserToDatabase,
    updateProfile,
    insertUserToAuthTable,
    selectUserFromAuth,
    updateName
} from '../dataModel/usertable.js'

import {
    CreatToken
} from '../userToken/token.js'

export const userSign = (req, res) => {
    let {userName, email, password} = req.body;

    allUser().then((users) => {

        console.log(users)
        let user = users.find((users) => users.email === email);
        console.log(user)

        if(user) return res.send("user Exist");

        bcrypt.hash(password, 10, function(err, hash){

            if(err) return res.send("some error in passowrd hashing..");

            insertUserToDatabase(userName, email, password=hash, 'defualt.jpg').then((response) => {
            let token = CreatToken(email);
            console.log(token)
            res.cookie('token',token);
            res.send(response)
        })
        })
    })
}


export const userLogin = (req, res) => {
    let {email, password} = req.body;

    allUser().then((users) => {
        let user = users.find((users) => users.email === email);
        console.log(user)

        if(!user) return res.send("No user on this email..");

        bcrypt.compare(password, user.password, function(err, result){

             if (err) {
                return res.status(500).send("Server error");
             }

            if (!result) {
                return res.send("Invalid password");
            }

            let token = CreatToken(user.email);
            res.cookie('token', token);
            res.send("user login..")
        })
    })
    
}


export const test = (req, res) => {

    const username = req.body?.user?.name;
    const email = req.body?.user?.email;
    const profile = req.body?.user?.picture;
    const sub = req.user.sub;

    if (!sub || !username || !email || !profile) {
        return res.status(400).send('Missing user data');
    }
    
    insertUserToAuthTable(sub, username, email, profile).then((response) => {
        res.send(response)
    }).catch((err) => {
        res.send(err)
    })
    
}

export const getUser = async (req, res) => {
   
    if (req.user.sub && req.user.sub.startsWith("google-oauth2|")) {
        let users = await selectUserFromAuth();
        let user = users.find((users) => users.sub === req.user.sub);
        if(!user) return res.send("no user");
        return res.send(user)
    }

    let users = await allUser();
    let user = users.find((users) => users.email === req.user.email);
    if(!user) return res.send("not user..");
    return res.send(user);
}

export const getUsers = (req, res) => {
    allUser().then((users) => {
        res.send(users)
    })
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null,'./public');
    },
    filename: function (req, file, cb) {
        crypto.randomBytes(12, function(err, name){
            let fn = name.toString("hex") + path.extname(file.originalname);
            cb(null, fn)
        })
    }
});

export const getFile = async (req, res) => {
    let file = req.file.filename;

     if (req.user.sub && req.user.sub.startsWith("google-oauth2|")) {
        let users = await selectUserFromAuth();
        let user = users.find((users) => users.sub === req.user.sub);
        if(!user) return res.send("no user");
        updateProfile('update authUser set profile = ? where email = ?', file, user.email).then((response)=>{
        res.send(response);
        })
    }

    const users = await allUser();
    let user = users.find((users) => users.email === req.user.email);
    if(!user) return res.send("profile not updatedd.");
    updateProfile('update users set profile = ? where email = ?', file, req.user.email).then((response)=>{
        res.send(response);
    })
}

export const updateUserName = async (req, res) => {
    let username = req.body.update;
    let users = await allUser();
    let user = users.find((users) => users.email === req.user.email);
    console.log(user)
    if(!user) return res.send("name not updated..");
    let result = await updateName("update users set username = ? where email = ?", user.email, username);
    res.send(result);
}

export const upload = multer({ storage: storage });