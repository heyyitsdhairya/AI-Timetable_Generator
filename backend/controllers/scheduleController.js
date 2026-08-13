const { spawn } = require('child_process');
const path = require('path');

exports.generateSchedule = (req, res) => {
    const data = req.body;

    const pythonScript = path.resolve(__dirname, '../../algorithm/timetable_ga.py');
    console.log('Running python script:', pythonScript);

    // Spawn python process
    const pythonProcess = spawn('python', [pythonScript]);

    let pythonResult = '';
    let pythonError = '';

    // Write data to stdin of python process
    pythonProcess.stdin.write(JSON.stringify(data));
    pythonProcess.stdin.end();

    pythonProcess.stdout.on('data', (data) => {
        pythonResult += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
        pythonError += data.toString();
    });

    pythonProcess.on('close', (code) => {
        if (code !== 0) {
            console.error(`Python process exited with code ${code}`, pythonError);
            return res.status(500).json({ success: false, error: 'Algorithm error', details: pythonError });
        }

        try {
            const result = JSON.parse(pythonResult);
            if (!result.success) {
                return res.status(400).json(result);
            }
            res.json(result);
        } catch (e) {
            console.error('Error parsing python output:', e, pythonResult);
            res.status(500).json({ success: false, error: 'Invalid output from algorithm' });
        }
    });
};
