var jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;


const fetchUser = (req, res, next) => {
    // get the user from JWT token and add ID to req object    
    const token = req.header('auth-token');
    if(!token){
        res.status(401).send({error: "plz authenticate using a valid token"})
    }
    try {
        const data = jwt.verify(token, JWT_SECRET)
        req.user = data.user;
    next();
    } catch (error) {
        return res.status(401).send({error: "Please authenticate using a valid token"})
    }
   

}

module.exports = fetchUser;
