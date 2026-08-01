const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use('/api', require('./routes/login'));
app.use('/api/user', require('./routes/user'));
app.use('/api/patient', require('./routes/patient'));
app.use('/api/record', require('./routes/medicalRecord'));

app.get('/', (req, res) => {
  res.json({ msg: '患者病历档案管理系统后端运行中' });
});

app.listen(PORT, () => {
  console.log(`后端服务已启动：http://localhost:${PORT}`);
});
