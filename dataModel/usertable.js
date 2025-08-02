
import sql from 'mysql2/promise';

   const  connection = await sql.createConnection({
        host : "localhost",
        user : 'root',
        password : "root123",
        database : 'ahmad'
    })

export const allUser = async () => {
    try {
        let [users] = await connection.query('select * from users')
        return users
    }catch(err) {
        return {err}
    }
}

export const insertUserToDatabase = async (userName, email, password, profile) => {
    try{
        connection.query("insert into users value (?, ?, ?, ?)", [userName, email, password, profile])
        return 'insert succesfuly';
    }catch(err) {
        return (err)
    }
}

export const insertUserToAuthTable = async (sub, username, email, profile) => {
    try{
        connection.query('insert into authUser value (?, ?, ?, ?)', [sub, username, email, profile]);
        return 'auth user inserted';
    }catch(err){
        return (err);
    }
}

export const selectUserFromAuth = async () => {
    try{
        let [users] = await connection.query('select * from authUser');
        return users;
    }catch(err){
        return (err);
    }
}

export const updateProfile = async (query, file, email) =>{
    try{
        await connection.query(query,[file, email]);
        return 'profile updatedd..'
    }catch(err) {
        return (err);
    }
}

export const updateName = async (query, email, name) => {
    try{
        await connection.query(query, [name, email]);
        return 'userName updated';
    }catch(err) {
        return (err);
    }
}