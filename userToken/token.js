import jwt from 'jsonwebtoken'
import  jwksClient from 'jwks-rsa'
import express from 'express';
const app = express();
import cookieParser from 'cookie-parser';
app.use(cookieParser());

const domain = 'dev-wj4s4d06ufmhjoyc.us.auth0.com';

const client = jwksClient({
    jwksUri : `https://${domain}/.well-known/jwks.json`
});

function getKey(hearder, callback){
    client.getSigningKey(hearder.kid, function(err, key){
        if(err) return callback(err);
        let singingkey = key.getPublicKey();
        callback(null, singingkey);

    })
}

export const CreatToken = (email) => {
    return jwt.sign({
        email
    }, 'secretkey',
    {issuer : "ahmad-token"})
}

export const verifyToken = (req, res, next) => {
    const token = req.cookies.token || (req.headers.authorization?.split(' ')[1]);
    
    if(!token) return res.send('token missing..');

    let decoded = jwt.decode(token, {complete : true});
    
    if(!decoded) return res.send("invalid formate of token..");

    let issuer = decoded.payload.iss;

    if(issuer && issuer.includes('auth0.com')){
        jwt.verify(token, getKey, {
            audience : 'https://ahmadapi.com',
            issuer : `https://${domain}/`,
            algorithms : ['RS256']
        }, (err, decode) => {
            if(err) return res.send("token is not verify");
            req.user = decode;
            res.cookie("token",token);
            next();
        })
    }else{
        jwt.verify(token, 'secretkey',{
            algorithms : ['HS256'],
            issuer : 'ahmad-token'
        },function(err, decode) {
            if(err) return res.send("token not varify..");
            req.user = decode;
            next();
        } )
    }
}