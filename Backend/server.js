require('dotenv').config();

const app = require('./src/app');
const config = require('./src/config');

app.listen(config.app.port, () => {
    console.log('=====================================');
    console.log('To-Do API');
    console.log('=====================================');
    console.log(`ENV      : ${config.app.env}`);
    console.log(`Base URL : http://localhost:${config.app.port}${config.app.apiPrefix}`);
    console.log('=====================================');
});