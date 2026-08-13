const express = require('express');
const cors = require('cors');
const scheduleController = require('./controllers/scheduleController');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/schedule', scheduleController.generateSchedule);

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
