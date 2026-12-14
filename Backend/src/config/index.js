require('dotenv').config();

module.exports = {
    app: {
        env: process.env.NODE_ENV || 'development',
        port: parseInt(process.env.PORT, 10) || 8000,
        apiPrefix: process.env.API_PREFIX || '/api',
    }
}