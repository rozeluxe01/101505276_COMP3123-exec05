const express = require('express');
const path = require('path');
const app = express();
const userRouter = require('./routes/users');

// Build in routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Application level Middleware
app.use((req, res, next) => {
  next();
});

// Add User Router
app.use('/api/v1/user', userRouter);

/*
- Create new html file name home.html 
- add <h1> tag with message "Welcome to ExpressJs Tutorial"
- Return home.html page to client
*/
app.get('/home', (req,res) => {
  res.sendFile(path.join(__dirname, 'home.html'));
});


/*
Add error handling middleware to handle below error
- Return 500 page with message "Server Error"
*/

app.use((err,req,res,next) => {
  res.send('This is error router');
});

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => { 
  console.log('Web Server is listening at port '+ (process.env.port || 8081));
});
